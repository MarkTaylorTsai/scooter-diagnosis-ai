-- Seed data for resolutions table
-- Repair instructions and cost estimates

INSERT INTO resolutions (id, cause_id, title, steps, estimated_labor_minutes, estimated_cost_min, estimated_cost_max, currency, difficulty_level) VALUES
-- Dead battery resolution
('res_001', '660e8400-e29b-41d4-a716-446655440001', 'Replace Dead Battery', 
'1. Turn off the scooter and remove the key
2. Locate the battery compartment (usually under the seat or in a side panel)
3. Disconnect the negative (-) terminal first, then the positive (+) terminal
4. Remove the old battery from its compartment
5. Clean the battery terminals and compartment
6. Install the new battery in the correct orientation
7. Connect the positive (+) terminal first, then the negative (-) terminal
8. Secure the battery in place
9. Test the scooter to ensure it starts properly', 
30, 45.00, 65.00, 'USD', 2),

-- Faulty starter motor resolution
('res_002', '660e8400-e29b-41d4-a716-446655440002', 'Replace Starter Motor', 
'1. Disconnect the battery to prevent electrical shock
2. Locate the starter motor (usually near the engine)
3. Disconnect the electrical connections from the starter
4. Remove the mounting bolts holding the starter in place
5. Remove the old starter motor
6. Install the new starter motor in the same position
7. Secure with mounting bolts
8. Reconnect the electrical connections
9. Reconnect the battery
10. Test the starter operation', 
90, 120.00, 180.00, 'USD', 4),

-- Bad spark plug resolution
('res_003', '660e8400-e29b-41d4-a716-446655440003', 'Replace Spark Plug', 
'1. Allow the engine to cool completely
2. Locate the spark plug (usually on top of the engine)
3. Remove the spark plug wire by pulling on the boot
4. Use a spark plug socket to remove the old spark plug
5. Check the gap on the new spark plug and adjust if necessary
6. Install the new spark plug by hand first, then tighten with socket
7. Reconnect the spark plug wire
8. Test the engine to ensure it runs smoothly', 
20, 8.50, 12.00, 'USD', 1),

-- Clogged fuel filter resolution
('res_004', '660e8400-e29b-41d4-a716-446655440004', 'Replace Fuel Filter', 
'1. Turn off the scooter and remove the key
2. Locate the fuel filter (usually in the fuel line between tank and carburetor)
3. Place a container under the filter to catch any spilled fuel
4. Use pliers to loosen the fuel line clamps
5. Remove the old fuel filter
6. Install the new fuel filter in the same direction as the old one
7. Secure the fuel lines with clamps
8. Check for any fuel leaks
9. Test the scooter to ensure it runs properly', 
45, 5.00, 15.00, 'USD', 2),

-- Dirty air filter resolution
('res_005', '660e8400-e29b-41d4-a716-446655440005', 'Clean or Replace Air Filter', 
'1. Locate the air filter box (usually near the carburetor)
2. Remove the air filter cover by loosening the screws or clips
3. Remove the air filter from the box
4. If it''s a paper filter, replace it with a new one
5. If it''s a foam filter, clean it with soap and water, then oil it lightly
6. Reinstall the air filter in the correct orientation
7. Replace the air filter cover
8. Test the scooter to ensure it runs properly', 
30, 12.00, 35.00, 'USD', 1),

-- Faulty ignition coil resolution
('res_006', '660e8400-e29b-41d4-a716-446655440006', 'Replace Ignition Coil', 
'1. Disconnect the battery to prevent electrical shock
2. Locate the ignition coil (usually near the spark plug)
3. Disconnect the spark plug wire from the coil
4. Disconnect the electrical connections from the coil
5. Remove the mounting bolts holding the coil in place
6. Remove the old ignition coil
7. Install the new ignition coil in the same position
8. Secure with mounting bolts
9. Reconnect the electrical connections
10. Reconnect the spark plug wire
11. Reconnect the battery
12. Test the engine to ensure it starts properly', 
60, 45.00, 75.00, 'USD', 3),

-- Carburetor problems resolution
('res_007', '660e8400-e29b-41d4-a716-446655440007', 'Clean and Adjust Carburetor', 
'1. Turn off the scooter and remove the key
2. Remove the air filter to access the carburetor
3. Disconnect the fuel line from the carburetor
4. Remove the throttle cable from the carburetor
5. Remove the carburetor mounting bolts
6. Remove the carburetor from the engine
7. Disassemble the carburetor carefully
8. Clean all parts with carburetor cleaner
9. Replace any damaged gaskets or seals
10. Reassemble the carburetor
11. Reinstall the carburetor on the engine
12. Reconnect the throttle cable and fuel line
13. Reinstall the air filter
14. Adjust the idle speed and mixture
15. Test the scooter to ensure it runs properly', 
120, 35.00, 85.00, 'USD', 4),

-- Fuel pump failure resolution
('res_008', '660e8400-e29b-41d4-a716-446655440008', 'Replace Fuel Pump', 
'1. Turn off the scooter and remove the key
2. Locate the fuel pump (usually near the fuel tank)
3. Disconnect the fuel lines from the pump
4. Disconnect the electrical connections from the pump
5. Remove the mounting bolts holding the pump in place
6. Remove the old fuel pump
7. Install the new fuel pump in the same position
8. Secure with mounting bolts
9. Reconnect the electrical connections
10. Reconnect the fuel lines
11. Check for any fuel leaks
12. Test the scooter to ensure it runs properly', 
75, 75.00, 120.00, 'USD', 3),

-- Worn brake pads resolution
('res_019', '660e8400-e29b-41d4-a716-446655440019', 'Replace Brake Pads', 
'1. Secure the scooter on a stand or center stand
2. Remove the wheel to access the brake caliper
3. Remove the brake caliper mounting bolts
4. Remove the old brake pads from the caliper
5. Clean the caliper and brake disc
6. Install the new brake pads in the caliper
7. Reinstall the brake caliper
8. Reinstall the wheel
9. Test the brakes to ensure they work properly
10. Check brake fluid level and add if necessary', 
60, 25.00, 45.00, 'USD', 3),

-- Worn brake discs resolution
('res_020', '660e8400-e29b-41d4-a716-446655440020', 'Replace Brake Discs', 
'1. Secure the scooter on a stand or center stand
2. Remove the wheel to access the brake disc
3. Remove the brake caliper from the disc
4. Remove the brake disc mounting bolts
5. Remove the old brake disc
6. Install the new brake disc in the same position
7. Secure with mounting bolts
8. Reinstall the brake caliper
9. Reinstall the wheel
10. Test the brakes to ensure they work properly', 
90, 35.00, 55.00, 'USD', 4),

-- Brake fluid leak resolution
('res_021', '660e8400-e29b-41d4-a716-446655440021', 'Repair Brake Fluid Leak', 
'1. Locate the source of the brake fluid leak
2. If it''s a hose leak, replace the brake hose
3. If it''s a caliper leak, rebuild or replace the caliper
4. If it''s a master cylinder leak, rebuild or replace the master cylinder
5. Bleed the brake system to remove air
6. Refill the brake fluid reservoir
7. Test the brakes to ensure they work properly
8. Check for any remaining leaks', 
120, 50.00, 150.00, 'USD', 4),

-- Loose steering bearings resolution
('res_026', '660e8400-e29b-41d4-a716-446655440026', 'Adjust or Replace Steering Bearings', 
'1. Secure the scooter on a stand
2. Remove the handlebars to access the steering head
3. Remove the steering head nut and washer
4. Remove the upper triple clamp
5. Remove the old steering bearings
6. Clean the steering head and bearing races
7. Install new steering bearings if needed
8. Reinstall the upper triple clamp
9. Adjust the steering bearing tension
10. Reinstall the handlebars
11. Test the steering to ensure it''s smooth', 
90, 25.00, 75.00, 'USD', 4),

-- Worn shock absorbers resolution
('res_029', '660e8400-e29b-41d4-a716-446655440029', 'Replace Shock Absorbers', 
'1. Secure the scooter on a stand
2. Remove the wheel to access the shock absorber
3. Remove the shock absorber mounting bolts
4. Remove the old shock absorber
5. Install the new shock absorber in the same position
6. Secure with mounting bolts
7. Reinstall the wheel
8. Test the suspension to ensure it works properly', 
75, 95.00, 150.00, 'USD', 3),

-- Punctured tire resolution
('res_053', '660e8400-e29b-41d4-a716-446655440053', 'Repair or Replace Punctured Tire', 
'1. Secure the scooter on a stand
2. Remove the wheel with the punctured tire
3. Remove the tire from the wheel rim
4. If the puncture is small, patch it from the inside
5. If the puncture is large or the tire is worn, replace the tire
6. Install the tire on the wheel rim
7. Inflate the tire to the correct pressure
8. Reinstall the wheel
9. Test the scooter to ensure it rides smoothly', 
60, 12.00, 60.00, 'USD', 2),

-- Worn tire tread resolution
('res_054', '660e8400-e29b-41d4-a716-446655440054', 'Replace Worn Tires', 
'1. Secure the scooter on a stand
2. Remove the wheel with the worn tire
3. Remove the tire from the wheel rim
4. Install the new tire on the wheel rim
5. Inflate the tire to the correct pressure
6. Reinstall the wheel
7. Test the scooter to ensure it rides smoothly', 
45, 45.00, 60.00, 'USD', 2),

-- Faulty alternator resolution
('res_012', '660e8400-e29b-41d4-a716-446655440012', 'Replace Alternator', 
'1. Disconnect the battery to prevent electrical shock
2. Locate the alternator (usually near the engine)
3. Disconnect the electrical connections from the alternator
4. Remove the alternator mounting bolts
5. Remove the old alternator
6. Install the new alternator in the same position
7. Secure with mounting bolts
8. Reconnect the electrical connections
9. Reconnect the battery
10. Test the charging system to ensure it works properly', 
90, 150.00, 220.00, 'USD', 4),

-- Bad voltage regulator resolution
('res_013', '660e8400-e29b-41d4-a716-446655440013', 'Replace Voltage Regulator', 
'1. Disconnect the battery to prevent electrical shock
2. Locate the voltage regulator (usually near the alternator)
3. Disconnect the electrical connections from the regulator
4. Remove the regulator mounting bolts
5. Remove the old voltage regulator
6. Install the new voltage regulator in the same position
7. Secure with mounting bolts
8. Reconnect the electrical connections
9. Reconnect the battery
10. Test the charging system to ensure it works properly', 
60, 45.00, 75.00, 'USD', 3),

-- Corroded connections resolution
('res_014', '660e8400-e29b-41d4-a716-446655440014', 'Clean Corroded Electrical Connections', 
'1. Disconnect the battery to prevent electrical shock
2. Locate the corroded electrical connections
3. Remove the connections from the terminals
4. Clean the terminals with a wire brush or sandpaper
5. Clean the connection ends with a wire brush
6. Apply dielectric grease to prevent future corrosion
7. Reconnect the connections
8. Reconnect the battery
9. Test the electrical system to ensure it works properly', 
45, 5.00, 25.00, 'USD', 2),

-- Faulty wiring resolution
('res_015', '660e8400-e29b-41d4-a716-446655440015', 'Repair or Replace Faulty Wiring', 
'1. Disconnect the battery to prevent electrical shock
2. Locate the faulty wiring
3. Remove the damaged section of wire
4. Install new wire of the same gauge
5. Solder or crimp the connections
6. Wrap the connections with electrical tape
7. Secure the wiring in place
8. Reconnect the battery
9. Test the electrical system to ensure it works properly', 
90, 15.00, 50.00, 'USD', 3),

-- Bad light bulbs resolution
('res_016', '660e8400-e29b-41d4-a716-446655440016', 'Replace Light Bulbs', 
'1. Turn off the scooter and remove the key
2. Locate the light fixture with the burned-out bulb
3. Remove the light fixture cover
4. Remove the old bulb by twisting it counterclockwise
5. Install the new bulb by twisting it clockwise
6. Replace the light fixture cover
7. Test the lights to ensure they work properly', 
20, 4.00, 45.00, 'USD', 1),

-- Blown fuse resolution
('res_011', '660e8400-e29b-41d4-a716-446655440011', 'Replace Blown Fuse', 
'1. Turn off the scooter and remove the key
2. Locate the fuse box (usually under the seat or near the battery)
3. Remove the fuse box cover
4. Locate the blown fuse (it will have a broken wire inside)
5. Remove the old fuse
6. Install a new fuse of the same amperage
7. Replace the fuse box cover
8. Test the electrical system to ensure it works properly', 
15, 2.00, 5.00, 'USD', 1),

-- Faulty switch resolution
('res_017', '660e8400-e29b-41d4-a716-446655440017', 'Replace Faulty Switch', 
'1. Disconnect the battery to prevent electrical shock
2. Locate the faulty switch
3. Remove the switch mounting screws
4. Disconnect the electrical connections from the switch
5. Remove the old switch
6. Install the new switch in the same position
7. Reconnect the electrical connections
8. Secure with mounting screws
9. Reconnect the battery
10. Test the switch to ensure it works properly', 
45, 25.00, 75.00, 'USD', 3),

-- Bad relay resolution
('res_018', '660e8400-e29b-41d4-a716-446655440018', 'Replace Bad Relay', 
'1. Disconnect the battery to prevent electrical shock
2. Locate the faulty relay
3. Remove the relay from its socket
4. Install the new relay in the same socket
5. Reconnect the battery
6. Test the electrical system to ensure it works properly', 
30, 15.00, 35.00, 'USD', 2);
