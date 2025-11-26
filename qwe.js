//базовый класс который ведет себя как абстрактный  
class SmartHomeObserver {
    update(event) {
        throw new Error("Метод update должен быть реализован");
    }
}
//лампа
class SmartLight extends SmartHomeObserver {
    constructor(name, adapter = null) {
        super(); //Вызываем конструктор родителя
        this.name = name;
        this.isOn = false;
        this.adapter = adapter;
    }

    update(event) {
        console.log(`${this.name} получила событие: ${event}`);
        if (event.includes("включить свет")) {
            this.turnOn();
        } else if (event.includes("выключить свет")) {
            this.turnOff();
        }
    }

    turnOn() {
        if (!this.isOn) {
            this.isOn = true;
            console.log(`${this.name}: свет включен`);
        }
        if (this.adapter) {
            this.adapter.sendCommand(`LIGHT_ON:${this.name}`);
        }
    }

    turnOff() {
        if (this.isOn) {
            this.isOn = false;
            console.log(`${this.name}: свет выключен`);
        }
        if (this.adapter) {
            this.adapter.sendCommand(`LIGHT_OFF:${this.name}`);
        }
    }
}

class SmartHomeHub {
    constructor() {
        this.observers = []; //массив всех подключ устройств
    }
    
    attach(observer) {
        if (!(observer instanceof SmartHomeObserver)) {
            throw new Error("Устройство должно наследовать SmartHomeObserver");
        }
        // Добавляем устройство в массив observers
        this.observers.push(observer);
        console.log(`Устройство подключено к системе`);
    }

    detach(observerToRemove) {
        // Находим индекс устройства в массиве
        const index = this.observers.indexOf(observerToRemove);
        
        // Если устройство найдено (index не -1), удаляем его
        if (index > -1) {
            this.observers.splice(index, 1); // Удаляем 1 элемент на позиции index
            console.log(`Устройство отключено от системы`);
        }
    }

    notify(event) {
        // Логируем какое событие произошло
        console.log(`\n СИСТЕМА: "${event}"`);
        // Проходим по КАЖДОМУ устройству в массиве observers
        this.observers.forEach(observer => {
            try {
                // Вызываем метод update у каждого устройства
                observer.update(event);
            } catch (error) {
                // Если в устройстве произошла ошибка - ловим ее
                console.error(`Ошибка: ${error.message}`);
            }
        });
    }
}
//термостат
class SmartThermostat extends SmartHomeObserver {
    constructor(name, adapter = null) {
        super(); // Вызываем конструктор родителя
        this.name = name;
        this.currentTemperature = 22; // Текущая температура
        this.targetTemperature = 22;  // Желаемая температура
    }

    update(event) {
        console.log(`${this.name} получил событие: ${event}`);
        
        // Реагируем на температурные события
        if (event.includes("Температура выше 25°C")) {
            this.coolDown();
        } else if (event.includes("Температура ниже 18°C")) {
            this.heatUp();
        } else if (event.includes("установить температуру")) {
            this.setTemperature(event);
        }
    }

    coolDown() {
        this.targetTemperature = 20;
        console.log(`${this.name}: Охлаждаю до 20°C`);
    }

    heatUp() {
        this.targetTemperature = 22;
        console.log(`${this.name}: Нагреваю до 22°C`);
    }

    setTemperature(event) {
        // Извлекаем температуру из текста команды
        const temperatureMatch = event.match(/(\d+)°C/);
        if (temperatureMatch) {
            const newTemp = parseInt(temperatureMatch[1]);
            this.targetTemperature = newTemp;
            console.log(`${this.name}: Установлена температура ${newTemp}°C`);
        }
    }
}
//система безопасности
class SecuritySystem extends SmartHomeObserver {
    constructor(name) {
        super();
        this.name = name;
        this.isArmed = false;    // Сигнализация выключена
        this.isAlarmActive = false; // Тревога не активна
    }

    update(event) {
        console.log(`${this.name} получил событие: ${event}`);
        
        // Реагируем на события безопасности
        if (event.includes("Открыта дверь") && this.isArmed) {
            this.triggerAlarm();
        } else if (event.includes("включить сигнализацию")) {
            this.armSystem();
        } else if (event.includes("выключить сигнализацию")) {
            this.disarmSystem();
        } else if (event.includes("тревога отменена")) {
            this.cancelAlarm();
        }
    }

    armSystem() {
        if (!this.isArmed) {
            this.isArmed = true;
            console.log(`${this.name}: Охрана АКТИВИРОВАНА`);
        }
    }

    disarmSystem() {
        if (this.isArmed) {
            this.isArmed = false;
            console.log(`${this.name}: Охрана ВЫКЛЮЧЕНА`);
        }
    }

    triggerAlarm() {
        if (!this.isAlarmActive) {
            this.isAlarmActive = true;
            console.log(`${this.name}: ТРЕВОГА! Обнаружено проникновение!`);
        }
    }

    cancelAlarm() {
        if (this.isAlarmActive) {
            this.isAlarmActive = false;
            console.log(`${this.name}: Тревога отменена`);
        }
    }
}


// Базовый класс для всех адаптеров устройств
class DeviceController {
    sendCommand(command) {
        throw new Error("Метод sendCommand должен быть реализован");
    }
}

class WiFiAdapter extends DeviceController {
    constructor() {
        super();
        this.protocol = "Wi-Fi";
    }

    sendCommand(command) {
        // Имитация отправки команды по Wi-Fi
        console.log(`[Wi-Fi] Отправка: ${command}`);
        // В реальной системе здесь был бы код для Wi-Fi соединения
    }
}

class BluetoothAdapter extends DeviceController {
    constructor() {
        super();
        this.protocol = "Bluetooth";
        this.isConnected = true;
    }

    sendCommand(command) {
        if (!this.isConnected) {
            console.log(`[Bluetooth] Ошибка: Устройство не подключено`);
            return;
        }
        // Имитация Bluetooth соединения
        console.log(`[Bluetooth] Отправка: ${command}`);
    }
}

class ZigbeeAdapter extends DeviceController {
    constructor() {
        super();
        this.protocol = "Zigbee";
    }

    sendCommand(command) {
        // Имитация Zigbee протокола
        console.log(`[Zigbee] Отправка: ${command}`);
    }
}



// 1. СОЗДАЕМ АДАПТЕРЫ ДЛЯ РАЗНЫХ ПРОТОКОЛОВ
const wifiAdapter = new WiFiAdapter();
const bluetoothAdapter = new BluetoothAdapter();
const zigbeeAdapter = new ZigbeeAdapter();
console.log("Адаптеры созданы: Wi-Fi, Bluetooth, Zigbee");

// 2. СОЗДАЕМ ЦЕНТР УПРАВЛЕНИЯ
const hub = new SmartHomeHub();
console.log("Центр управления создан");

// 3. СОЗДАЕМ УСТРОЙСТВА С РАЗНЫМИ АДАПТЕРАМИ
const kitchenLight = new SmartLight("Кухонная лампа", wifiAdapter);
const bedroomLight = new SmartLight("Спальня", bluetoothAdapter);
const livingThermo = new SmartThermostat("Термостат гостиной", zigbeeAdapter);
const mainSecurity = new SecuritySystem("Главная сигнализация", wifiAdapter);
console.log("Устройства созданы с разными протоколами");

// 4. ПОДКЛЮЧАЕМ УСТРОЙСТВА К СИСТЕМЕ
hub.attach(kitchenLight);
hub.attach(bedroomLight);
hub.attach(livingThermo);
hub.attach(mainSecurity);
console.log("Все устройства подключены к системе");

// 5. ТЕСТИРУЕМ РАЗНЫЕ СЦЕНАРИИ
hub.notify("включить свет");
hub.notify("установить температуру 24°C");

hub.notify("включить сигнализацию");
hub.notify("Открыта дверь"); // Должна сработать тревога

hub.notify("тревога отменена");
hub.notify("выключить сигнализацию");
hub.notify("Температура выше 25°C"); // Термостат охладит

hub.notify("сделай кофе"); // Устройства проигнорируют
hub.notify("привет мир");

hub.detach(kitchenLight);
hub.notify("включить свет"); // Кухонная лампа не сработает