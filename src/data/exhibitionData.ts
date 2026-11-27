export interface PinConnection {
  component: string;
  signal: string;
  boardPin: string;
  direction: 'Input' | 'Output' | 'Power' | 'Bus';
  notes: string;
}

export interface SubsystemSpec {
  id: 'uno' | 'mega' | 'solar';
  tabLabel: string;
  title: string;
  controller: string;
  summary: string;
  imagePath: string;
  imageAlt: string;
  logicRules: Array<{
    condition: string;
    action: string;
  }>;
  pins: PinConnection[];
}

export const HERO_DIORAMA_IMAGE =
  '/src/assets/images/hero_exhibition_diorama_1795748716487.jpg';

export const SUBSYSTEM_SPECS: SubsystemSpec[] = [
  {
    id: 'uno',
    tabLabel: 'Arduino Uno · Smart Agriculture',
    title: 'Automated Soil Irrigation & 16×2 LCD Telemetry',
    controller: 'Arduino Uno R3 (ATmega328P)',
    summary:
      'Continuously samples soil moisture via the hygroscopic probe and ambient temperature. When soil drops below the moisture threshold, the relay engages the submersible water pump; once soil saturates, the pump cuts off automatically while the 16×2 LCD displays live temperature and pump state.',
    imagePath: '/src/assets/images/sub_smart_agri_uno_1795748716482.jpg',
    imageAlt:
      'Arduino Uno wired to a 16x2 backlit LCD display, hygroscopic soil moisture probe, and miniature water pump',
    logicRules: [
      {
        condition: 'Hygroscopic Sensor reads DRY (< 45% moisture)',
        action: 'Relay closes (Pin D7 HIGH) — Water Pump turns ON and irrigates crops',
      },
      {
        condition: 'Hygroscopic Sensor reads WET (≥ 45% moisture)',
        action: 'Relay opens (Pin D7 LOW) — Water Pump turns OFF to conserve water',
      },
      {
        condition: 'Every 500 ms polling cycle',
        action: '16×2 LCD refreshes Line 1 (Temperature in °C) and Line 2 (Pump ON / OFF)',
      },
    ],
    pins: [
      {
        component: 'Hygroscopic Soil Sensor',
        signal: 'Analog Moisture (AO)',
        boardPin: 'A0',
        direction: 'Input',
        notes: 'Measures soil conductivity; dry soil produces higher analog reading',
      },
      {
        component: 'Temperature Sensor (LM35)',
        signal: 'Analog Voltage (Vout)',
        boardPin: 'A1',
        direction: 'Input',
        notes: '10 mV / °C linear output converted to real-time Celsius',
      },
      {
        component: '5V Relay & Water Pump',
        signal: 'Pump Control (IN)',
        boardPin: 'D7',
        direction: 'Output',
        notes: 'Drives submersible 5V DC irrigation pump through relay isolation',
      },
      {
        component: '16×2 Liquid Crystal Display',
        signal: 'RS, E, D4, D5, D6, D7',
        boardPin: 'D12, D11, D5, D4, D3, D2',
        direction: 'Output',
        notes: '4-bit parallel HD44780 interface displaying temperature & pump status',
      },
    ],
  },
  {
    id: 'mega',
    tabLabel: 'Arduino Mega · Street Lamps & Traffic',
    title: 'LDR Dusk-to-Dawn Street Lighting & Ultrasonic Crosswalk',
    controller: 'Arduino Mega 2560 (ATmega2560)',
    summary:
      'Manages civic roadway automation using dual independent control loops. An LDR photoresistor monitors ambient light to switch street lamps ON at night and OFF during daylight, while an HC-SR04 ultrasonic rangefinder watches the pedestrian crosswalk and forces the traffic signal to RED whenever a person or obstacle enters the crossing.',
    imagePath: '/src/assets/images/sub_smart_city_mega_1795748717005.jpg',
    imageAlt:
      'Arduino Mega connected to solar-roofed model homes, LED street lamps, and an ultrasonic crosswalk traffic light',
    logicRules: [
      {
        condition: 'LDR detects Night Time (< 350 lux ambient light)',
        action: 'Street Lamp array energizes (Pin D8 HIGH) for safe nocturnal visibility',
      },
      {
        condition: 'LDR detects Day Time (≥ 350 lux ambient light)',
        action: 'Street Lamp array turns OFF automatically (Pin D8 LOW) to save energy',
      },
      {
        condition: 'Ultrasonic Sensor detects obstacle in crosswalk (≤ 30 cm)',
        action: 'Traffic Light switches to RED (Pin D22 HIGH) and vehicles halt before crosswalk',
      },
      {
        condition: 'Ultrasonic Sensor detects clear crosswalk (> 30 cm)',
        action: 'Traffic Light switches to GREEN (Pin D24 HIGH) and traffic resumes',
      },
    ],
    pins: [
      {
        component: 'LDR Photoresistor Divider',
        signal: 'Ambient Light Level',
        boardPin: 'A0',
        direction: 'Input',
        notes: '10 kΩ voltage divider; analog drop triggers night street lighting',
      },
      {
        component: 'LED Street Lamp Array',
        signal: 'Lamp Transistor Gate',
        boardPin: 'D8',
        direction: 'Output',
        notes: 'Drives warm-white boulevard LEDs along the residential street',
      },
      {
        component: 'HC-SR04 Ultrasonic Sensor',
        signal: 'TRIG / ECHO',
        boardPin: 'D9 / D10',
        direction: 'Input',
        notes: 'Measures distance across the crosswalk zone in centimeters',
      },
      {
        component: 'Traffic Light Signal',
        signal: 'RED / GREEN LEDs',
        boardPin: 'D22 / D24',
        direction: 'Output',
        notes: 'Switches roadway signal between Red (Stop) and Green (Go)',
      },
    ],
  },
  {
    id: 'solar',
    tabLabel: 'Solar Microgrid · Smart Houses',
    title: 'Rooftop Photovoltaic Generation & Residential Storage',
    controller: '6V Monocrystalline Solar Array + Charge Controller',
    summary:
      'Every residential house in the exhibition model mounts a rooftop solar panel array that harvests daylight irradiance into clean DC electricity, charging a central lithium storage bank that supplies clean power to residential interior LEDs after sunset.',
    imagePath: '/src/assets/images/hero_exhibition_diorama_1795748716487.jpg',
    imageAlt:
      'Full exhibition scale model showing rooftop solar panels across all residential houses beside the smart agriculture farm',
    logicRules: [
      {
        condition: 'Daylight Irradiance (LDR ≥ 350 lux)',
        action: 'Rooftop panels generate peak DC power and charge residential storage cells',
      },
      {
        condition: 'Night Mode (LDR < 350 lux)',
        action: 'Stored solar battery energy powers warm interior home lighting cleanly',
      },
    ],
    pins: [
      {
        component: 'House Rooftop PV Panels (×3)',
        signal: '6V DC Parallel Bus',
        boardPin: 'Solar Bus + / -',
        direction: 'Power',
        notes: 'Wired in parallel via Schottky blocking diodes to prevent reverse drain',
      },
      {
        component: 'TP4056 Charge Regulator',
        signal: 'Battery Storage (3.7V)',
        boardPin: 'BAT+ / OUT+',
        direction: 'Power',
        notes: 'Regulates solar input to safely store energy for night operation',
      },
      {
        component: 'Residential Interior Lighting',
        signal: 'Switched 5V Bus',
        boardPin: 'D8 (Inverted Day)',
        direction: 'Output',
        notes: 'Illuminates house interiors cleanly from harvested solar reserves at night',
      },
    ],
  },
];

export const ARDUINO_UNO_SKETCH = `// Smart Agriculture Controller — Arduino Uno
// Reads Hygroscopic Soil Sensor & LM35 Temperature Sensor
// Controls Water Pump Relay & 16x2 Liquid Crystal Display

#include <LiquidCrystal.h>

// LCD Pins: RS=12, E=11, D4=5, D5=4, D6=3, D7=2
LiquidCrystal lcd(12, 11, 5, 4, 3, 2);

const int SOIL_PIN = A0;     // Hygroscopic moisture sensor
const int TEMP_PIN = A1;     // LM35 temperature sensor
const int PUMP_PIN = 7;      // Relay module controlling water pump

// Threshold: below 45% moisture means soil is dry
const int DRY_THRESHOLD = 45;

void setup() {
  pinMode(PUMP_PIN, OUTPUT);
  digitalWrite(PUMP_PIN, LOW);

  lcd.begin(16, 2);
  lcd.print("Smart Agri Ready");
  delay(1200);
  lcd.clear();
}

void loop() {
  // 1. Read Hygroscopic Sensor and convert to 0-100% moisture
  int rawSoil = analogRead(SOIL_PIN);
  int moisturePct = map(rawSoil, 1023, 280, 0, 100);
  moisturePct = constrain(moisturePct, 0, 100);

  // 2. Read real-time temperature in Celsius
  int rawTemp = analogRead(TEMP_PIN);
  float voltage = rawTemp * (5.0 / 1023.0);
  float tempC = voltage * 100.0;

  // 3. Automated Pump Control
  bool isDry = (moisturePct < DRY_THRESHOLD);
  if (isDry) {
    digitalWrite(PUMP_PIN, HIGH);  // Soil dry -> Turn ON water pump
  } else {
    digitalWrite(PUMP_PIN, LOW);   // Soil wet -> Turn OFF water pump
  }

  // 4. Update 16x2 LCD Display with Temperature & Pump Status
  lcd.setCursor(0, 0);
  lcd.print("TEMP:");
  lcd.print(tempC, 1);
  lcd.print("C ");
  lcd.print(isDry ? "DRY " : "WET ");

  lcd.setCursor(0, 1);
  lcd.print("PUMP:");
  lcd.print(isDry ? "ON  [ACTIVE]" : "OFF [OK]    ");

  delay(500);
}`;

export const ARDUINO_MEGA_SKETCH = `// Smart Street Lamps & Crosswalk Traffic Controller — Arduino Mega 2560
// LDR Sensor automates Day/Night street lamps
// HC-SR04 Ultrasonic Sensor detects crosswalk obstacles & sets Red/Green signal

const int LDR_PIN = A0;          // Light Dependent Resistor
const int STREET_LAMP_PIN = 8;   // Street lamp relay / MOSFET

const int TRIG_PIN = 9;          // Ultrasonic trigger pin
const int ECHO_PIN = 10;         // Ultrasonic echo pin

const int RED_LIGHT_PIN = 22;    // Traffic light RED LED
const int GREEN_LIGHT_PIN = 24;  // Traffic light GREEN LED

const int NIGHT_THRESHOLD = 350; // Below 350 = Night time
const int OBSTACLE_CM = 30;      // Obstacle within 30 cm stops traffic

void setup() {
  pinMode(STREET_LAMP_PIN, OUTPUT);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(RED_LIGHT_PIN, OUTPUT);
  pinMode(GREEN_LIGHT_PIN, OUTPUT);

  digitalWrite(STREET_LAMP_PIN, LOW);
  digitalWrite(RED_LIGHT_PIN, LOW);
  digitalWrite(GREEN_LIGHT_PIN, HIGH);
}

long readCrosswalkDistanceCm() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH, 25000);
  if (duration == 0) return 999; // No echo in range
  return (duration * 0.0343) / 2;
}

void loop() {
  // 1. Day/Night Street Lamp Automation via LDR
  int ambientLight = analogRead(LDR_PIN);
  if (ambientLight < NIGHT_THRESHOLD) {
    digitalWrite(STREET_LAMP_PIN, HIGH); // Night time -> Street lamps ON
  } else {
    digitalWrite(STREET_LAMP_PIN, LOW);  // Day time -> Street lamps OFF
  }

  // 2. Ultrasonic Crosswalk Obstacle Detection
  long distanceCm = readCrosswalkDistanceCm();
  if (distanceCm <= OBSTACLE_CM) {
    // Pedestrian or obstacle in crosswalk -> RED light, stop vehicles
    digitalWrite(RED_LIGHT_PIN, HIGH);
    digitalWrite(GREEN_LIGHT_PIN, LOW);
  } else {
    // Clear crosswalk -> GREEN light, vehicles proceed
    digitalWrite(RED_LIGHT_PIN, LOW);
    digitalWrite(GREEN_LIGHT_PIN, HIGH);
  }

  delay(150);
}`;
