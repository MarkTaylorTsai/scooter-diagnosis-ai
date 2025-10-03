-- Seed data for parts table
-- Replacement parts catalog with realistic pricing

INSERT INTO parts (id, sku, name, description, category, default_unit_cost, vendor) VALUES
-- Battery parts
('part_001', 'BAT-12V-7AH', '12V 7Ah Sealed Lead Acid Battery', 'Standard scooter battery for most models', 'electrical', 45.00, 'Yuasa'),
('part_002', 'BAT-12V-9AH', '12V 9Ah Sealed Lead Acid Battery', 'High capacity battery for larger scooters', 'electrical', 65.00, 'Yuasa'),
('part_003', 'BAT-12V-12AH', '12V 12Ah Sealed Lead Acid Battery', 'Extra high capacity battery', 'electrical', 85.00, 'Yuasa'),

-- Spark plug parts
('part_004', 'SP-NGK-CR7HSA', 'NGK CR7HSA Spark Plug', 'Standard spark plug for most 4-stroke scooters', 'ignition', 8.50, 'NGK'),
('part_005', 'SP-NGK-CR8HSA', 'NGK CR8HSA Spark Plug', 'Hotter spark plug for cold weather', 'ignition', 8.50, 'NGK'),
('part_006', 'SP-NGK-CR6HSA', 'NGK CR6HSA Spark Plug', 'Colder spark plug for hot weather', 'ignition', 8.50, 'NGK'),

-- Air filter parts
('part_007', 'AF-PAPER-STD', 'Paper Air Filter', 'Standard paper air filter', 'air_intake', 12.00, 'K&N'),
('part_008', 'AF-FOAM-STD', 'Foam Air Filter', 'Washable foam air filter', 'air_intake', 18.00, 'K&N'),
('part_009', 'AF-HIGH-FLOW', 'High Flow Air Filter', 'Performance air filter', 'air_intake', 35.00, 'K&N'),

-- Fuel filter parts
('part_010', 'FF-INLINE-STD', 'Inline Fuel Filter', 'Standard inline fuel filter', 'fuel', 5.00, 'Generic'),
('part_011', 'FF-INLINE-HIGH', 'High Quality Inline Fuel Filter', 'Premium inline fuel filter', 'fuel', 12.00, 'Bosch'),
('part_012', 'FF-TANK-STD', 'Tank Fuel Filter', 'Standard tank fuel filter', 'fuel', 15.00, 'Generic'),

-- Brake parts
('part_013', 'BP-FRONT-STD', 'Front Brake Pads', 'Standard front brake pads', 'brakes', 25.00, 'EBC'),
('part_014', 'BP-REAR-STD', 'Rear Brake Pads', 'Standard rear brake pads', 'brakes', 25.00, 'EBC'),
('part_015', 'BP-FRONT-PREM', 'Premium Front Brake Pads', 'High performance front brake pads', 'brakes', 45.00, 'EBC'),
('part_016', 'BP-REAR-PREM', 'Premium Rear Brake Pads', 'High performance rear brake pads', 'brakes', 45.00, 'EBC'),
('part_017', 'BD-FRONT-STD', 'Front Brake Disc', 'Standard front brake disc', 'brakes', 35.00, 'Generic'),
('part_018', 'BD-REAR-STD', 'Rear Brake Disc', 'Standard rear brake disc', 'brakes', 35.00, 'Generic'),
('part_019', 'BF-STD', 'Brake Fluid DOT 4', 'Standard brake fluid', 'brakes', 8.00, 'Motul'),

-- Oil and lubricants
('part_020', 'OIL-10W40-STD', '10W-40 Motor Oil', 'Standard 10W-40 motor oil (1L)', 'lubrication', 12.00, 'Castrol'),
('part_021', 'OIL-10W40-SYN', '10W-40 Synthetic Oil', 'Synthetic 10W-40 motor oil (1L)', 'lubrication', 18.00, 'Castrol'),
('part_022', 'OIL-15W50-STD', '15W-50 Motor Oil', 'Standard 15W-50 motor oil (1L)', 'lubrication', 12.00, 'Castrol'),
('part_023', 'OIL-FILTER-STD', 'Oil Filter', 'Standard oil filter', 'lubrication', 8.00, 'Generic'),

-- Cooling system parts
('part_024', 'COOLANT-STD', 'Engine Coolant', 'Standard engine coolant (1L)', 'cooling', 15.00, 'Prestone'),
('part_025', 'COOLANT-PREM', 'Premium Engine Coolant', 'Premium engine coolant (1L)', 'cooling', 22.00, 'Prestone'),
('part_026', 'THERMOSTAT-STD', 'Thermostat', 'Standard thermostat', 'cooling', 25.00, 'Generic'),
('part_027', 'RADIATOR-CAP', 'Radiator Cap', 'Radiator pressure cap', 'cooling', 12.00, 'Generic'),

-- Electrical parts
('part_028', 'FUSE-10A', '10A Fuse', 'Standard 10A blade fuse', 'electrical', 2.00, 'Generic'),
('part_029', 'FUSE-15A', '15A Fuse', 'Standard 15A blade fuse', 'electrical', 2.00, 'Generic'),
('part_030', 'FUSE-20A', '20A Fuse', 'Standard 20A blade fuse', 'electrical', 2.00, 'Generic'),
('part_031', 'BULB-H7', 'H7 Headlight Bulb', 'Standard H7 headlight bulb', 'electrical', 15.00, 'Philips'),
('part_032', 'BULB-H4', 'H4 Headlight Bulb', 'Standard H4 headlight bulb', 'electrical', 12.00, 'Philips'),
('part_033', 'BULB-LED', 'LED Headlight Bulb', 'LED headlight bulb', 'electrical', 45.00, 'Philips'),
('part_034', 'BULB-TAIL', 'Taillight Bulb', 'Standard taillight bulb', 'electrical', 5.00, 'Generic'),
('part_035', 'BULB-TURN', 'Turn Signal Bulb', 'Standard turn signal bulb', 'electrical', 4.00, 'Generic'),

-- Starter parts
('part_036', 'STARTER-STD', 'Starter Motor', 'Standard starter motor', 'electrical', 120.00, 'Generic'),
('part_037', 'STARTER-PREM', 'Premium Starter Motor', 'Premium starter motor', 'electrical', 180.00, 'Denso'),
('part_038', 'STARTER-SOL', 'Starter Solenoid', 'Starter solenoid', 'electrical', 35.00, 'Generic'),

-- Alternator parts
('part_039', 'ALT-STD', 'Alternator', 'Standard alternator', 'electrical', 150.00, 'Generic'),
('part_040', 'ALT-PREM', 'Premium Alternator', 'Premium alternator', 'electrical', 220.00, 'Denso'),
('part_041', 'ALT-REG', 'Voltage Regulator', 'Voltage regulator', 'electrical', 45.00, 'Generic'),

-- Clutch parts
('part_042', 'CLUTCH-PLATE', 'Clutch Plate', 'Standard clutch plate', 'transmission', 35.00, 'Generic'),
('part_043', 'CLUTCH-SPRING', 'Clutch Spring', 'Clutch spring', 'transmission', 15.00, 'Generic'),
('part_044', 'CLUTCH-CABLE', 'Clutch Cable', 'Clutch cable', 'transmission', 25.00, 'Generic'),

-- Transmission parts
('part_045', 'TRANS-OIL', 'Transmission Oil', 'Transmission oil (1L)', 'transmission', 18.00, 'Motul'),
('part_046', 'TRANS-FILTER', 'Transmission Filter', 'Transmission filter', 'transmission', 22.00, 'Generic'),

-- Tire parts
('part_047', 'TIRE-FRONT-12', 'Front Tire 12 inch', 'Standard front tire 12 inch', 'tires', 45.00, 'Michelin'),
('part_048', 'TIRE-REAR-12', 'Rear Tire 12 inch', 'Standard rear tire 12 inch', 'tires', 50.00, 'Michelin'),
('part_049', 'TIRE-FRONT-14', 'Front Tire 14 inch', 'Standard front tire 14 inch', 'tires', 55.00, 'Michelin'),
('part_050', 'TIRE-REAR-14', 'Rear Tire 14 inch', 'Standard rear tire 14 inch', 'tires', 60.00, 'Michelin'),
('part_051', 'TUBE-12', 'Inner Tube 12 inch', 'Inner tube for 12 inch tire', 'tires', 12.00, 'Generic'),
('part_052', 'TUBE-14', 'Inner Tube 14 inch', 'Inner tube for 14 inch tire', 'tires', 15.00, 'Generic'),

-- Suspension parts
('part_053', 'SHOCK-FRONT', 'Front Shock Absorber', 'Front shock absorber', 'suspension', 85.00, 'Generic'),
('part_054', 'SHOCK-REAR', 'Rear Shock Absorber', 'Rear shock absorber', 'suspension', 95.00, 'Generic'),
('part_055', 'SHOCK-PREM', 'Premium Shock Absorber', 'Premium shock absorber', 'suspension', 150.00, 'KYB'),

-- Steering parts
('part_056', 'BEARING-STEER', 'Steering Bearing', 'Steering head bearing', 'steering', 25.00, 'Generic'),
('part_057', 'BEARING-WHEEL', 'Wheel Bearing', 'Wheel bearing', 'steering', 18.00, 'Generic'),

-- Carburetor parts
('part_058', 'CARB-GASKET', 'Carburetor Gasket', 'Carburetor gasket set', 'fuel', 12.00, 'Generic'),
('part_059', 'CARB-JET', 'Carburetor Jet', 'Carburetor main jet', 'fuel', 8.00, 'Generic'),
('part_060', 'CARB-NEEDLE', 'Carburetor Needle', 'Carburetor needle valve', 'fuel', 15.00, 'Generic'),

-- Fuel system parts
('part_061', 'FUEL-PUMP', 'Fuel Pump', 'Electric fuel pump', 'fuel', 75.00, 'Generic'),
('part_062', 'FUEL-LINE', 'Fuel Line', 'Fuel line (per meter)', 'fuel', 8.00, 'Generic'),
('part_063', 'FUEL-TANK', 'Fuel Tank', 'Fuel tank', 'fuel', 120.00, 'Generic'),

-- Safety parts
('part_064', 'HORN-STD', 'Horn', 'Standard electric horn', 'safety', 25.00, 'Generic'),
('part_065', 'MIRROR-STD', 'Side Mirror', 'Standard side mirror', 'safety', 35.00, 'Generic'),
('part_066', 'SEAT-COVER', 'Seat Cover', 'Seat cover', 'comfort', 45.00, 'Generic'),

-- Tools and supplies
('part_067', 'TOOL-SET', 'Basic Tool Set', 'Basic scooter tool set', 'tools', 65.00, 'Generic'),
('part_068', 'CLEANER-DEGREASER', 'Engine Degreaser', 'Engine degreaser (1L)', 'maintenance', 12.00, 'Generic'),
('part_069', 'GREASE-MULTI', 'Multi-Purpose Grease', 'Multi-purpose grease', 'maintenance', 8.00, 'Generic'),
('part_070', 'THREAD-LOCK', 'Thread Locking Compound', 'Thread locking compound', 'maintenance', 6.00, 'Loctite');
