-- Seed data for causes table
-- Potential root causes with realistic descriptions

INSERT INTO causes (id, name, description, category) VALUES
-- Engine-related causes
('660e8400-e29b-41d4-a716-446655440001', 'Dead battery', 'Battery has insufficient charge to start the engine', 'electrical'),
('660e8400-e29b-41d4-a716-446655440002', 'Faulty starter motor', 'Starter motor is damaged or worn and cannot turn the engine', 'electrical'),
('660e8400-e29b-41d4-a716-446655440003', 'Bad spark plug', 'Spark plug is fouled, worn, or damaged, preventing proper ignition', 'ignition'),
('660e8400-e29b-41d4-a716-446655440004', 'Clogged fuel filter', 'Fuel filter is blocked, restricting fuel flow to the engine', 'fuel'),
('660e8400-e29b-41d4-a716-446655440005', 'Dirty air filter', 'Air filter is clogged with dirt, restricting air flow to the engine', 'air_intake'),
('660e8400-e29b-41d4-a716-446655440006', 'Faulty ignition coil', 'Ignition coil is damaged and cannot provide proper spark voltage', 'ignition'),
('660e8400-e29b-41d4-a716-446655440007', 'Carburetor problems', 'Carburetor is dirty, misadjusted, or damaged, affecting fuel mixture', 'fuel'),
('660e8400-e29b-41d4-a716-446655440008', 'Fuel pump failure', 'Fuel pump is not working, preventing fuel delivery to the engine', 'fuel'),
('660e8400-e29b-41d4-a716-446655440009', 'Timing belt/chain issues', 'Timing belt or chain is worn, loose, or broken, affecting engine timing', 'engine'),
('660e8400-e29b-41d4-a716-446655440010', 'Low compression', 'Engine has low compression due to worn piston rings or valves', 'engine'),

-- Electrical system causes
('660e8400-e29b-41d4-a716-446655440011', 'Blown fuse', 'Electrical fuse has blown, cutting power to affected systems', 'electrical'),
('660e8400-e29b-41d4-a716-446655440012', 'Faulty alternator', 'Alternator is not charging the battery properly', 'electrical'),
('660e8400-e29b-41d4-a716-446655440013', 'Bad voltage regulator', 'Voltage regulator is not controlling charging voltage properly', 'electrical'),
('660e8400-e29b-41d4-a716-446655440014', 'Corroded connections', 'Electrical connections are corroded, causing poor conductivity', 'electrical'),
('660e8400-e29b-41d4-a716-446655440015', 'Faulty wiring', 'Wiring harness is damaged, shorted, or has poor connections', 'electrical'),
('660e8400-e29b-41d4-a716-446655440016', 'Bad light bulbs', 'Light bulbs are burned out or damaged', 'electrical'),
('660e8400-e29b-41d4-a716-446655440017', 'Faulty switch', 'Electrical switch is damaged or not making proper contact', 'electrical'),
('660e8400-e29b-41d4-a716-446655440018', 'Bad relay', 'Electrical relay is stuck or not switching properly', 'electrical'),

-- Brake system causes
('660e8400-e29b-41d4-a716-446655440019', 'Worn brake pads', 'Brake pads are worn down and need replacement', 'brakes'),
('660e8400-e29b-41d4-a716-446655440020', 'Worn brake discs', 'Brake discs are worn, warped, or damaged', 'brakes'),
('660e8400-e29b-41d4-a716-446655440021', 'Brake fluid leak', 'Brake fluid is leaking from the hydraulic system', 'brakes'),
('660e8400-e29b-41d4-a716-446655440022', 'Air in brake lines', 'Air has entered the brake hydraulic system', 'brakes'),
('660e8400-e29b-41d4-a716-446655440023', 'Faulty brake master cylinder', 'Brake master cylinder is not functioning properly', 'brakes'),
('660e8400-e29b-41d4-a716-446655440024', 'Stuck brake caliper', 'Brake caliper is stuck and not releasing properly', 'brakes'),
('660e8400-e29b-41d4-a716-446655440025', 'Worn brake cables', 'Brake cables are stretched, frayed, or damaged', 'brakes'),

-- Steering and suspension causes
('660e8400-e29b-41d4-a716-446655440026', 'Loose steering bearings', 'Steering head bearings are loose or worn', 'steering'),
('660e8400-e29b-41d4-a716-446655440027', 'Worn steering components', 'Steering linkage or components are worn or damaged', 'steering'),
('660e8400-e29b-41d4-a716-446655440028', 'Faulty suspension', 'Suspension components are worn, damaged, or misadjusted', 'suspension'),
('660e8400-e29b-41d4-a716-446655440029', 'Worn shock absorbers', 'Shock absorbers are worn and not damping properly', 'suspension'),
('660e8400-e29b-41d4-a716-446655440030', 'Bent frame', 'Scooter frame is bent or damaged from impact', 'frame'),
('660e8400-e29b-41d4-a716-446655440031', 'Worn wheel bearings', 'Wheel bearings are worn and causing play or noise', 'wheels'),

-- Fuel system causes
('660e8400-e29b-41d4-a716-446655440032', 'Clogged fuel injectors', 'Fuel injectors are clogged and not spraying fuel properly', 'fuel'),
('660e8400-e29b-41d4-a716-446655440033', 'Bad fuel quality', 'Fuel is contaminated or of poor quality', 'fuel'),
('660e8400-e29b-41d4-a716-446655440034', 'Fuel line blockage', 'Fuel lines are blocked or restricted', 'fuel'),
('660e8400-e29b-41d4-a716-446655440035', 'Faulty fuel pressure regulator', 'Fuel pressure regulator is not maintaining proper pressure', 'fuel'),
('660e8400-e29b-41d4-a716-446655440036', 'Leaking fuel tank', 'Fuel tank has a leak or crack', 'fuel'),
('660e8400-e29b-41d4-a716-446655440037', 'Faulty fuel gauge', 'Fuel gauge is not reading accurately', 'fuel'),

-- Engine mechanical causes
('660e8400-e29b-41d4-a716-446655440038', 'Worn piston rings', 'Piston rings are worn, causing low compression', 'engine'),
('660e8400-e29b-41d4-a716-446655440039', 'Burned valves', 'Valves are burned or not seating properly', 'engine'),
('660e8400-e29b-41d4-a716-446655440040', 'Worn camshaft', 'Camshaft is worn, affecting valve timing', 'engine'),
('660e8400-e29b-41d4-a716-446655440041', 'Faulty thermostat', 'Thermostat is stuck open or closed, affecting cooling', 'cooling'),
('660e8400-e29b-41d4-a716-446655440042', 'Clogged radiator', 'Radiator is blocked or damaged, affecting cooling', 'cooling'),
('660e8400-e29b-41d4-a716-446655440043', 'Faulty water pump', 'Water pump is not circulating coolant properly', 'cooling'),
('660e8400-e29b-41d4-a716-446655440044', 'Low oil level', 'Engine oil level is too low', 'lubrication'),
('660e8400-e29b-41d4-a716-446655440045', 'Dirty oil', 'Engine oil is contaminated or degraded', 'lubrication'),
('660e8400-e29b-41d4-a716-446655440046', 'Faulty oil pump', 'Oil pump is not circulating oil properly', 'lubrication'),

-- Transmission causes
('660e8400-e29b-41d4-a716-446655440047', 'Worn clutch plates', 'Clutch plates are worn and not engaging properly', 'transmission'),
('660e8400-e29b-41d4-a716-446655440048', 'Faulty clutch cable', 'Clutch cable is stretched or damaged', 'transmission'),
('660e8400-e29b-41d4-a716-446655440049', 'Worn transmission gears', 'Transmission gears are worn or damaged', 'transmission'),
('660e8400-e29b-41d4-a716-446655440050', 'Low transmission fluid', 'Transmission fluid level is too low', 'transmission'),
('660e8400-e29b-41d4-a716-446655440051', 'Dirty transmission fluid', 'Transmission fluid is contaminated or degraded', 'transmission'),
('660e8400-e29b-41d4-a716-446655440052', 'Faulty shift mechanism', 'Gear shift mechanism is damaged or misadjusted', 'transmission'),

-- Tire and wheel causes
('660e8400-e29b-41d4-a716-446655440053', 'Punctured tire', 'Tire has a puncture or hole', 'tires'),
('660e8400-e29b-41d4-a716-446655440054', 'Worn tire tread', 'Tire tread is worn down and needs replacement', 'tires'),
('660e8400-e29b-41d4-a716-446655440055', 'Uneven tire wear', 'Tire is wearing unevenly due to alignment or suspension issues', 'tires'),
('660e8400-e29b-41d4-a716-446655440056', 'Low tire pressure', 'Tire pressure is too low', 'tires'),
('660e8400-e29b-41d4-a716-446655440057', 'Bent rim', 'Wheel rim is bent or damaged', 'wheels'),
('660e8400-e29b-41d4-a716-446655440058', 'Faulty tire valve', 'Tire valve is damaged or not sealing properly', 'tires'),

-- Safety system causes
('660e8400-e29b-41d4-a716-446655440059', 'Faulty ABS sensor', 'ABS sensor is damaged or not reading wheel speed', 'safety'),
('660e8400-e29b-41d4-a716-446655440060', 'Bad ABS module', 'ABS control module is faulty', 'safety'),
('660e8400-e29b-41d4-a716-446655440061', 'Faulty brake light switch', 'Brake light switch is not working properly', 'safety'),
('660e8400-e29b-41d4-a716-446655440062', 'Worn seat material', 'Seat material is worn or damaged', 'comfort'),
('660e8400-e29b-41d4-a716-446655440063', 'Loose mirror mount', 'Mirror mounting is loose or damaged', 'safety'),
('660e8400-e29b-41d4-a716-446655440064', 'Faulty horn switch', 'Horn switch is damaged or not making contact', 'safety');
