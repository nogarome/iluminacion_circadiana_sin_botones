
import { AppConfig } from "../types";

export const generateArduinoSketch = (config: AppConfig): string => {
  const { 
      location, nightBrightness, minKelvin, maxKelvin, maxBrightness, 
      brightnessStartAlt, brightnessFullAlt, minWarmBias, 
      kelvinStartAlt, kelvinFullAlt, timezoneOffset
  } = config;

  // Calculamos valores iniciales por defecto
  const defLat = location.lat;
  const defLon = location.lng;
  
  return `/*
  CONTROLADOR DE VENTANA CIRCADIANA (Luminia V5.5 - FEEDBACK MEJORADO)
  -----------------------------------------------
  
  CAMBIOS V5.5:
  - FEEDBACK DE BRILLO: Al cambiar de nivel con 'B', ahora muestra el porcentaje (100%, 75%, 50%).
  - Mantiene correcciones de RTC (V5.3) y Status completo (V5.4).
  
  HARDWARE REQUERIDO:
  - Arduino Nano / Uno
  - Modulo Bluetooth HC-05/06 (D12 RX, D13 TX)
  - RTC DS3231 (I2C)
  - Tiras LED CCT + MOSFETs (D9, D10)
*/

#include <Wire.h>
#include <RTClib.h>
#include <SoftwareSerial.h>
#include <EEPROM.h>

// --- HARDWARE PINOUT ---
#define PIN_WARM 9
#define PIN_COLD 10
#define BT_RX 12
#define BT_TX 13

// --- DATA ---
struct Config {
  byte magic;           
  float lat;
  float lon;
  int minK;
  int maxK;
  byte maxBri;          
  byte nightBri;        
  float briStartAlt;    
  float briFullAlt;     
  int sunriseOffset;    
  int sunsetOffset;
  float kStartAlt;
  float kFullAlt;
  float warmBias;
  float timezone;       
};

Config conf;
const byte MAGIC_NUMBER = 0x48; 

RTC_DS3231 rtc;
SoftwareSerial bt(BT_RX, BT_TX);

// Estado Global
int currentLevelIdx = 0; // 0=Max, 1=Med, 2=Min
bool isNightMode = false;
bool isDemoMode = false;
unsigned long lastDemoUpdate = 0;
int demoMinutes = 0;

// Variables de Comunicación
String inputBuffer = "";
unsigned long lastSerialTime = 0;

void(* resetFunc) (void) = 0;

void loadConfig() {
  EEPROM.get(0, conf);
  if (conf.magic != MAGIC_NUMBER) {
    Serial.println(F("V5.5 Factory Reset..."));
    conf.magic = MAGIC_NUMBER;
    conf.lat = ${defLat};
    conf.lon = ${defLon};
    conf.minK = ${minKelvin};
    conf.maxK = ${maxKelvin};
    conf.maxBri = ${maxBrightness};
    conf.nightBri = ${nightBrightness};
    conf.briStartAlt = ${brightnessStartAlt};
    conf.briFullAlt = ${brightnessFullAlt};
    conf.sunriseOffset = ${config.sunriseOffset};
    conf.sunsetOffset = ${config.sunsetOffset};
    conf.kStartAlt = ${kelvinStartAlt};
    conf.kFullAlt = ${kelvinFullAlt};
    conf.warmBias = ${minWarmBias};
    conf.timezone = ${timezoneOffset};
    EEPROM.put(0, conf); 
  }
}

void printStatus() {
  DateTime now = rtc.now();
  bt.println(F("--- LUMINIA V5.5 STATUS ---"));
  
  // 1. FECHA Y HORA
  bt.print(F("TIME: ")); 
  bt.print(now.year()); bt.print(F("/"));
  bt.print(now.month()); bt.print(F("/"));
  bt.print(now.day()); bt.print(F(" "));
  if(now.hour() < 10) bt.print('0'); bt.print(now.hour()); bt.print(F(":"));
  if(now.minute() < 10) bt.print('0'); bt.print(now.minute()); bt.print(F(":"));
  if(now.second() < 10) bt.print('0'); bt.println(now.second());

  // 2. ESTADO
  bt.print(F("MODE:")); 
  if (isNightMode) bt.println(F(" NIGHT (OFF)"));
  else if (isDemoMode) bt.println(F(" DEMO"));
  else bt.println(F(" AUTO"));
  
  bt.print(F("LEVEL:")); 
  if(currentLevelIdx == 0) bt.println(F(" 100%"));
  else if(currentLevelIdx == 1) bt.println(F(" 75%"));
  else bt.println(F(" 50%"));

  // 3. PARAMETROS TECNICOS COMPLETOS
  bt.println(F("--- CONFIG ---"));
  
  bt.print(F("LAT:")); bt.println(conf.lat);
  bt.print(F("LNG:")); bt.println(conf.lon);
  bt.print(F("TZ:")); bt.println(conf.timezone);
  
  bt.print(F("MAXBRI:")); bt.println(conf.maxBri);
  bt.print(F("NIGHTBRI:")); bt.println(conf.nightBri);

  bt.print(F("MINK:")); bt.println(conf.minK);
  bt.print(F("MAXK:")); bt.println(conf.maxK);

  bt.print(F("KSTART:")); bt.println(conf.kStartAlt);
  bt.print(F("KFULL:")); bt.println(conf.kFullAlt);

  bt.print(F("BRISTART:")); bt.println(conf.briStartAlt);
  bt.print(F("BRIFULL:")); bt.println(conf.briFullAlt);

  bt.print(F("SUNRISE:")); bt.println(conf.sunriseOffset);
  bt.print(F("SUNSET:")); bt.println(conf.sunsetOffset);

  bt.print(F("WARMBIAS:")); bt.println(conf.warmBias);
  bt.println(F("-----------------------"));
}

void processCommand(String cmd) {
  cmd.trim(); 
  cmd.toUpperCase();
  
  if (cmd.length() == 0) return;

  if (cmd == "PING") {
    bt.println("PONG");
  }
  else if (cmd == "D" || cmd == "DEMO") {
    isDemoMode = !isDemoMode;
    bt.println(isDemoMode ? "DEMO: ON" : "DEMO: OFF");
  }
  else if (cmd == "N" || cmd == "NOCHE") {
    isNightMode = !isNightMode;
    bt.println(isNightMode ? "NOCHE: ON" : "NOCHE: OFF");
  }
  else if (cmd == "+" || cmd == "MAX") {
     currentLevelIdx = 0;
     bt.println("BRI: MAX (100%)");
  }
  else if (cmd == "-" || cmd == "MIN") {
     currentLevelIdx = 2;
     bt.println("BRI: MIN (50%)");
  }
  else if (cmd == "B" || cmd == "BRILLO") {
     currentLevelIdx = (currentLevelIdx + 1) % 3;
     bt.print(F("NIVEL ")); bt.print(currentLevelIdx);
     if(currentLevelIdx == 0) bt.println(F(" (100%)"));
     else if(currentLevelIdx == 1) bt.println(F(" (75%)"));
     else bt.println(F(" (50%)"));
  }
  else if (cmd == "STATUS") {
    printStatus();
  } 
  else if (cmd == "SAVE") {
    EEPROM.put(0, conf);
    bt.println("SAVED OK");
  }
  else if (cmd == "RESET") {
    bt.println("REBOOTING...");
    delay(100);
    resetFunc();
  }
  // COMANDO SETTIME
  else if (cmd.startsWith("SETTIME:")) {
      String t = cmd.substring(8);
      t.trim();
      bt.print("RX: "); bt.println(t); 
      
      if (t.length() >= 12) {
          int y = t.substring(0, 4).toInt();
          int m = t.substring(4, 6).toInt();
          int d = t.substring(6, 8).toInt();
          int h = t.substring(8, 10).toInt();
          int mn = t.substring(10, 12).toInt();
          
          bt.print("SET: "); bt.print(y); bt.print("/"); bt.print(m); bt.print("/"); bt.print(d);
          bt.print(" "); bt.print(h); bt.print(":"); bt.println(mn);
          
          rtc.adjust(DateTime(y, m, d, h, mn, 0));
          delay(100); 
          bt.println("TIME UPDATED OK");
      } else {
          bt.println("ERR: FORMAT YYYYMMDDHHMM");
      }
  }
  // --- PARAMETROS ---
  else if (cmd.startsWith("LAT:")) { conf.lat = cmd.substring(4).toFloat(); bt.println("OK"); }
  else if (cmd.startsWith("LNG:")) { conf.lon = cmd.substring(4).toFloat(); bt.println("OK"); }
  else if (cmd.startsWith("TZ:")) { conf.timezone = cmd.substring(3).toFloat(); bt.println("OK"); }
  else if (cmd.startsWith("MAXBRI:")) { conf.maxBri = cmd.substring(7).toInt(); bt.println("OK"); }
  else if (cmd.startsWith("NIGHTBRI:")) { conf.nightBri = cmd.substring(9).toInt(); bt.println("OK"); }
  else if (cmd.startsWith("MINK:")) { conf.minK = cmd.substring(5).toInt(); bt.println("OK"); }
  else if (cmd.startsWith("MAXK:")) { conf.maxK = cmd.substring(5).toInt(); bt.println("OK"); }
  else if (cmd.startsWith("SUNRISE:")) { conf.sunriseOffset = cmd.substring(8).toInt(); bt.println("OK"); }
  else if (cmd.startsWith("SUNSET:")) { conf.sunsetOffset = cmd.substring(7).toInt(); bt.println("OK"); }
  else if (cmd.startsWith("BRISTART:")) { conf.briStartAlt = cmd.substring(9).toFloat(); bt.println("OK"); }
  else if (cmd.startsWith("BRIFULL:")) { conf.briFullAlt = cmd.substring(8).toFloat(); bt.println("OK"); }
  else if (cmd.startsWith("KSTART:")) { conf.kStartAlt = cmd.substring(7).toFloat(); bt.println("OK"); }
  else if (cmd.startsWith("KFULL:")) { conf.kFullAlt = cmd.substring(6).toFloat(); bt.println("OK"); }
  else if (cmd.startsWith("WARMBIAS:")) { conf.warmBias = cmd.substring(9).toFloat(); bt.println("OK"); }
  else {
    bt.print("UNKNOWN: "); bt.println(cmd);
  }
}

void setup() {
  Serial.begin(9600);
  bt.begin(9600);
  
  pinMode(PIN_WARM, OUTPUT);
  pinMode(PIN_COLD, OUTPUT);
  
  Serial.println("--- BOOT SEQUENCE V5.5 ---");
  
  // DIAGNOSTICO DE RTC CRITICO
  if (!rtc.begin()) { 
      Serial.println("CRITICAL ERROR: RTC NOT FOUND!"); 
      bt.println("ERR: RTC DISCONNECTED");
      while(1) {
         Serial.println("CHECK WIRING (SDA/SCL)");
         delay(1000);
      }
  } else {
      Serial.println("RTC: FOUND OK");
      bt.println("RTC: OK");
  }

  if (rtc.lostPower()) { 
      Serial.println("RTC LOST POWER -> SETTING COMPILATION TIME");
      bt.println("RTC POWER LOSS - RESET TIME");
      rtc.adjust(DateTime(F(__DATE__), F(__TIME__))); 
  }

  loadConfig();
  
  Serial.println("Luminia V5.5 READY");
  bt.println("LUMINIA V5.5 READY");
}

int getDayOfYear(DateTime t) {
  uint8_t days[] = {31,28,31,30,31,30,31,31,30,31,30,31};
  if (t.year() % 4 == 0) days[1] = 29;
  int d = t.day();
  for (int i=0; i<t.month()-1; i++) d += days[i];
  return d;
}

float getSunAltitude(DateTime t) {
  int d = getDayOfYear(t); 
  
  // 1. EOT
  float rad = 0.01745329;
  float bRad = 2.0 * 3.14159 * (d - 81) / 365.0;
  float eot = 9.87 * sin(2*bRad) - 7.53 * cos(bRad) - 1.5 * sin(bRad);
  
  // 2. Correccion
  float timeCorrection = 4 * (conf.lon - (15 * conf.timezone)) + eot;
  
  // 3. Tiempo Solar
  float localMinutes = t.hour() * 60 + t.minute();
  float solarMinutes = localMinutes + timeCorrection;
  
  float ha = (solarMinutes / 60.0 - 12.0) * 15.0;
  
  // 4. Declinacion
  float decl = 23.45 * sin(bRad);
  
  // 5. Altitud
  float latRad = conf.lat * rad;
  float declRad = decl * rad;
  float haRad = ha * rad;

  float sinAlt = sin(latRad) * sin(declRad) + cos(latRad) * cos(declRad) * cos(haRad);
  
  if (sinAlt > 1.0) sinAlt = 1.0;
  if (sinAlt < -1.0) sinAlt = -1.0;
  
  return asin(sinAlt) * 57.29577;
}

void applyLight(int kelvin, int bri) {
  int globalMax = map(conf.maxBri, 0, 100, 0, 255);
  int nightMax = map(conf.nightBri, 0, 100, 0, 255);
  
  float levelFactor = 1.0;
  if (currentLevelIdx == 1) levelFactor = 0.75;
  if (currentLevelIdx == 2) levelFactor = 0.50;
  
  int finalBri = bri * (globalMax / 255.0) * levelFactor;
  
  if (finalBri < nightMax) {
    finalBri = isNightMode ? 0 : nightMax;
  }
  
  float ratio = (float)(kelvin - conf.minK) / (conf.maxK - conf.minK);
  float biasLimit = 1.0 - conf.warmBias;
  ratio = constrain(ratio, 0.0, biasLimit); 
  
  analogWrite(PIN_WARM, (1.0 - ratio) * finalBri);
  analogWrite(PIN_COLD, ratio * finalBri);
}

void loop() {
  // LECTURA SERIAL / BLUETOOTH
  while (bt.available()) {
    char c = bt.read();
    lastSerialTime = millis();
    
    if (c == '\\n' || c == '\\r') {
      if (inputBuffer.length() > 0) {
        processCommand(inputBuffer);
        inputBuffer = "";
      }
    } 
    else {
      if (inputBuffer.length() < 30) { 
        inputBuffer += c;
      }
    }
  }
  
  if (inputBuffer.length() > 0 && (millis() - lastSerialTime > 200)) {
     processCommand(inputBuffer);
     inputBuffer = "";
  }
  
  DateTime now = rtc.now();
  if (isDemoMode) {
    if (millis() - lastDemoUpdate > 50) {
      demoMinutes = (demoMinutes + 5) % 1440;
      lastDemoUpdate = millis();
    }
    now = DateTime(now.year(), now.month(), now.day(), demoMinutes/60, demoMinutes%60, 0);
  }

  float alt = getSunAltitude(now);
  
  // LOGICA LUZ
  int offsetMin = (now.hour() < 12) ? conf.sunriseOffset : -conf.sunsetOffset;
  float effectiveStart = conf.briStartAlt + (offsetMin * 0.25);
  float briSpan = conf.briFullAlt - effectiveStart;
  if(briSpan <= 0) briSpan = 1.0; 
  float bFact = constrain((alt - effectiveStart) / briSpan, 0.0, 1.0);
  int targetBri = bFact * 255;
  
  float kSpan = conf.kFullAlt - conf.kStartAlt;
  if (kSpan <= 0) kSpan = 1.0;
  float kFact = constrain((alt - conf.kStartAlt) / kSpan, 0.0, 1.0);
  int targetK = conf.minK + (conf.maxK - conf.minK) * kFact;

  applyLight(targetK, targetBri);
  
  // LOGGING (USB)
  static unsigned long lastLog = 0;
  if (millis() - lastLog > 2000) {
    lastLog = millis();
    
    Serial.print("DATE: ");
    Serial.print(now.year()); Serial.print("-");
    Serial.print(now.month()); Serial.print("-");
    Serial.print(now.day());
    
    Serial.print(" | TIME: ");
    if(now.hour() < 10) Serial.print('0'); Serial.print(now.hour()); Serial.print(':');
    if(now.minute() < 10) Serial.print('0'); Serial.print(now.minute()); Serial.print(':');
    if(now.second() < 10) Serial.print('0'); Serial.print(now.second());
    
    Serial.print(" | SOL: "); Serial.print(alt);
    Serial.print(" | K: "); Serial.print(targetK);
    Serial.print(" | B: "); Serial.println(targetBri);
  }

  delay(20); 
}
`;
};
