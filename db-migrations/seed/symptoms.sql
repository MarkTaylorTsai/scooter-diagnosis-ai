-- Seed data for symptoms table
-- Common scooter problems with realistic descriptions

INSERT INTO symptoms (id, name, description, category, severity) VALUES
-- Engine Problems
('550e8400-e29b-41d4-a716-446655440001', 'Engine won''t start', 'The scooter engine fails to start when attempting to turn it on', 'engine', 4),
('550e8400-e29b-41d4-a716-446655440002', 'Engine starts but dies immediately', 'Engine starts but shuts off right away, often within seconds', 'engine', 3),
('550e8400-e29b-41d4-a716-446655440003', 'Engine runs rough or misfires', 'Engine runs but with irregular firing, stuttering, or backfiring', 'engine', 3),
('550e8400-e29b-41d4-a716-446655440004', 'Engine overheats', 'Engine temperature rises above normal operating range', 'engine', 4),
('550e8400-e29b-41d4-a716-446655440005', 'Engine makes unusual noises', 'Engine produces knocking, rattling, or grinding sounds', 'engine', 3),

-- Electrical Problems
('550e8400-e29b-41d4-a716-446655440006', 'Battery won''t charge', 'Battery fails to hold or accept charge from charging system', 'electrical', 3),
('550e8400-e29b-41d4-a716-446655440007', 'Lights don''t work', 'Headlights, taillights, or turn signals fail to illuminate', 'electrical', 2),
('550e8400-e29b-41d4-a716-446655440008', 'Horn doesn''t work', 'Horn fails to sound when button is pressed', 'electrical', 1),
('550e8400-e29b-41d4-a716-446655440009', 'Dashboard lights flicker', 'Dashboard indicators or gauges flicker or are dim', 'electrical', 2),
('550e8400-e29b-41d4-a716-446655440010', 'Starter motor doesn''t engage', 'Starter motor fails to turn the engine when starting', 'electrical', 4),

-- Mechanical Problems
('550e8400-e29b-41d4-a716-446655440011', 'Brakes don''t work properly', 'Braking system fails to slow or stop the scooter effectively', 'mechanical', 5),
('550e8400-e29b-41d4-a716-446655440012', 'Brakes squeak or grind', 'Brakes produce squeaking, grinding, or metal-on-metal sounds', 'mechanical', 3),
('550e8400-e29b-41d4-a716-446655440013', 'Steering feels loose', 'Handlebar steering feels loose, wobbly, or unresponsive', 'mechanical', 4),
('550e8400-e29b-41d4-a716-446655440014', 'Suspension problems', 'Suspension feels too stiff, too soft, or makes noise', 'mechanical', 3),
('550e8400-e29b-41d4-a716-446655440015', 'Tire problems', 'Tires are flat, worn, or have unusual wear patterns', 'mechanical', 3),

-- Fuel System Problems
('550e8400-e29b-41d4-a716-446655440016', 'Fuel leak', 'Fuel is leaking from the scooter, creating safety hazard', 'fuel', 5),
('550e8400-e29b-41d4-a716-446655440017', 'Poor fuel economy', 'Scooter consumes more fuel than expected for normal operation', 'fuel', 2),
('550e8400-e29b-41d4-a716-446655440018', 'Fuel system clogged', 'Fuel system appears blocked or restricted, affecting performance', 'fuel', 3),
('550e8400-e29b-41d4-a716-446655440019', 'Engine runs rich', 'Engine runs with too much fuel, causing black smoke or poor performance', 'fuel', 3),
('550e8400-e29b-41d4-a716-446655440020', 'Engine runs lean', 'Engine runs with too little fuel, causing hesitation or stalling', 'fuel', 3),

-- Transmission Problems
('550e8400-e29b-41d4-a716-446655440021', 'Transmission slips', 'Transmission fails to engage properly or slips between gears', 'transmission', 4),
('550e8400-e29b-41d4-a716-446655440022', 'Clutch problems', 'Clutch doesn''t engage or disengage properly', 'transmission', 4),
('550e8400-e29b-41d4-a716-446655440023', 'Gear shifting issues', 'Difficulty shifting gears or gears don''t engage properly', 'transmission', 3),
('550e8400-e29b-41d4-a716-446655440024', 'Transmission noise', 'Transmission produces grinding, whining, or clicking sounds', 'transmission', 3),

-- Performance Problems
('550e8400-e29b-41d4-a716-446655440025', 'Loss of power', 'Scooter has reduced power output or acceleration', 'performance', 3),
('550e8400-e29b-41d4-a716-446655440026', 'Poor acceleration', 'Scooter accelerates slowly or hesitates during acceleration', 'performance', 2),
('550e8400-e29b-41d4-a716-446655440027', 'Top speed reduced', 'Scooter cannot reach normal top speed', 'performance', 2),
('550e8400-e29b-41d4-a716-446655440028', 'Engine stalls at idle', 'Engine stalls when scooter is idling or at low RPM', 'performance', 3),
('550e8400-e29b-41d4-a716-446655440029', 'Rough idle', 'Engine idles roughly or inconsistently', 'performance', 2),

-- Safety Problems
('550e8400-e29b-41d4-a716-446655440030', 'Safety systems not working', 'Safety features like ABS or stability control are not functioning', 'safety', 5),
('550e8400-e29b-41d4-a716-446655440031', 'Mirrors loose or broken', 'Side mirrors are loose, broken, or not properly adjusted', 'safety', 2),
('550e8400-e29b-41d4-a716-446655440032', 'Seat problems', 'Seat is loose, damaged, or uncomfortable', 'safety', 1),
('550e8400-e29b-41d4-a716-446655440033', 'Frame damage', 'Scooter frame shows signs of damage or stress', 'safety', 5),
('550e8400-e29b-41d4-a716-446655440034', 'Wheels wobble', 'Wheels have excessive play or wobble during operation', 'safety', 4);
