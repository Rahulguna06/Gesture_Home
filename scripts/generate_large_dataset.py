"""
Script to generate 5,000 sample dataset for appliance ML training
"""
import random
import csv
import os

def generate():
    gestures = ['OPEN_PALM', 'CLOSED_FIST', 'THUMBS_UP', 'THUMBS_DOWN', 'POINTING', 'VICTORY', 'THREE_FINGERS', 'FOUR_FINGERS', 'PINCH']
    appliances = ['FAN', 'AC', 'LIGHT', 'TV']
    rows = []

    random.seed(42)

    for i in range(5000):
        temp = random.randint(16, 35)
        hour = random.randint(0, 23)
        occupancy = random.randint(1, 6)
        humidity = random.randint(30, 85)
        gesture = random.choice(gestures)
        appliance = random.choice(appliances)

        # Feature engineering
        heat_index = round(temp + 0.05 * humidity, 1)
        is_night = 1 if (hour >= 19 or hour <= 6) else 0

        # Ground truth logic
        if gesture == 'OPEN_PALM':
            state = 'ON'
            action = f"{appliance}_ON"
        elif gesture == 'CLOSED_FIST':
            state = 'OFF'
            action = f"{appliance}_OFF"
        elif gesture == 'THUMBS_UP':
            state = 'ON'
            action = 'AC_TEMP_DEC' if appliance == 'AC' else 'FAN_SPEED_INC'
        elif gesture == 'THUMBS_DOWN':
            state = 'OFF'
            action = 'AC_TEMP_INC' if appliance == 'AC' else 'FAN_SPEED_DEC'
        elif gesture == 'VICTORY' and appliance == 'AC':
            state = 'ON'
            action = 'AC_ON'
        elif gesture == 'PINCH' and appliance == 'LIGHT':
            state = 'ON'
            action = 'LIGHT_BRIGHTNESS_DEC'
        elif appliance == 'AC' and temp >= 26:
            state = 'ON'
            action = 'AC_ON'
        elif appliance == 'LIGHT' and is_night == 1:
            state = 'ON'
            action = 'LIGHT_ON'
        elif appliance == 'FAN' and temp >= 24:
            state = 'ON'
            action = 'FAN_ON'
        else:
            state = 'ON' if random.random() > 0.50 else 'OFF'
            action = f"{appliance}_{state}"

        # 3% label noise
        if random.random() < 0.03:
            state = 'OFF' if state == 'ON' else 'ON'

        power = 0
        if state == 'ON':
            power_map = {'FAN': 45, 'AC': 1450, 'LIGHT': 12, 'TV': 85}
            power = power_map.get(appliance, 50) + random.randint(-5, 15)

        rows.append({
            'id': f'sample-{i+1}',
            'ambientTemp': temp,
            'timeOfDayHour': hour,
            'roomOccupancy': occupancy,
            'humidity': humidity,
            'heatIndex': heat_index,
            'isNight': is_night,
            'currentGesture': gesture,
            'targetAppliance': appliance,
            'applianceAction': action,
            'powerConsumptionWatts': power,
            'recommendedState': state
        })

    out_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'appliance_dataset.csv')
    fieldnames = ['id', 'ambientTemp', 'timeOfDayHour', 'roomOccupancy', 'humidity', 'heatIndex', 'isNight', 'currentGesture', 'targetAppliance', 'applianceAction', 'powerConsumptionWatts', 'recommendedState']
    with open(out_path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)
    print(f"Generated 5,000 dataset samples into {out_path}")

if __name__ == '__main__':
    generate()
