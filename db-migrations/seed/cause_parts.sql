-- Seed data for cause_parts table
-- Parts required for each cause

INSERT INTO cause_parts (cause_id, part_id, quantity, required) VALUES
-- Dead battery parts
('660e8400-e29b-41d4-a716-446655440001', 'part_001', 1, true),

-- Faulty starter motor parts
('660e8400-e29b-41d4-a716-446655440002', 'part_036', 1, true),

-- Bad spark plug parts
('660e8400-e29b-41d4-a716-446655440003', 'part_004', 1, true),

-- Clogged fuel filter parts
('660e8400-e29b-41d4-a716-446655440004', 'part_010', 1, true),

-- Dirty air filter parts
('660e8400-e29b-41d4-a716-446655440005', 'part_007', 1, true),

-- Faulty ignition coil parts
('660e8400-e29b-41d4-a716-446655440006', 'part_036', 1, true),

-- Carburetor problems parts
('660e8400-e29b-41d4-a716-446655440007', 'part_058', 1, true),
('660e8400-e29b-41d4-a716-446655440007', 'part_059', 1, false),
('660e8400-e29b-41d4-a716-446655440007', 'part_060', 1, false),

-- Fuel pump failure parts
('660e8400-e29b-41d4-a716-446655440008', 'part_061', 1, true),

-- Timing belt/chain issues parts
('660e8400-e29b-41d4-a716-446655440009', 'part_020', 1, false),
('660e8400-e29b-41d4-a716-446655440009', 'part_023', 1, false),

-- Low compression parts
('660e8400-e29b-41d4-a716-446655440010', 'part_020', 2, false),
('660e8400-e29b-41d4-a716-446655440010', 'part_023', 1, false),

-- Blown fuse parts
('660e8400-e29b-41d4-a716-446655440011', 'part_028', 1, true),

-- Faulty alternator parts
('660e8400-e29b-41d4-a716-446655440012', 'part_039', 1, true),

-- Bad voltage regulator parts
('660e8400-e29b-41d4-a716-446655440013', 'part_041', 1, true),

-- Corroded connections parts
('660e8400-e29b-41d4-a716-446655440014', 'part_069', 1, false),

-- Faulty wiring parts
('660e8400-e29b-41d4-a716-446655440015', 'part_062', 2, false),

-- Bad light bulbs parts
('660e8400-e29b-41d4-a716-446655440016', 'part_031', 1, true),

-- Faulty switch parts
('660e8400-e29b-41d4-a716-446655440017', 'part_064', 1, false),

-- Bad relay parts
('660e8400-e29b-41d4-a716-446655440018', 'part_028', 1, false),

-- Worn brake pads parts
('660e8400-e29b-41d4-a716-446655440019', 'part_013', 1, true),

-- Worn brake discs parts
('660e8400-e29b-41d4-a716-446655440020', 'part_017', 1, true),

-- Brake fluid leak parts
('660e8400-e29b-41d4-a716-446655440021', 'part_019', 1, true),
('660e8400-e29b-41d4-a716-446655440021', 'part_062', 1, false),

-- Air in brake lines parts
('660e8400-e29b-41d4-a716-446655440022', 'part_019', 1, true),

-- Faulty brake master cylinder parts
('660e8400-e29b-41d4-a716-446655440023', 'part_019', 1, true),

-- Stuck brake caliper parts
('660e8400-e29b-41d4-a716-446655440024', 'part_013', 1, false),
('660e8400-e29b-41d4-a716-446655440024', 'part_019', 1, false),

-- Worn brake cables parts
('660e8400-e29b-41d4-a716-446655440025', 'part_044', 1, true),

-- Loose steering bearings parts
('660e8400-e29b-41d4-a716-446655440026', 'part_056', 1, true),

-- Worn steering components parts
('660e8400-e29b-41d4-a716-446655440027', 'part_056', 1, false),

-- Faulty suspension parts
('660e8400-e29b-41d4-a716-446655440028', 'part_053', 1, true),

-- Worn shock absorbers parts
('660e8400-e29b-41d4-a716-446655440029', 'part_053', 1, true),

-- Bent frame parts
('660e8400-e29b-41d4-a716-446655440030', 'part_067', 1, false),

-- Worn wheel bearings parts
('660e8400-e29b-41d4-a716-446655440031', 'part_057', 2, true),

-- Clogged fuel injectors parts
('660e8400-e29b-41d4-a716-446655440032', 'part_010', 1, true),

-- Bad fuel quality parts
('660e8400-e29b-41d4-a716-446655440033', 'part_010', 1, false),

-- Fuel line blockage parts
('660e8400-e29b-41d4-a716-446655440034', 'part_062', 2, false),

-- Faulty fuel pressure regulator parts
('660e8400-e29b-41d4-a716-446655440035', 'part_061', 1, false),

-- Leaking fuel tank parts
('660e8400-e29b-41d4-a716-446655440036', 'part_063', 1, true),

-- Faulty fuel gauge parts
('660e8400-e29b-41d4-a716-446655440037', 'part_063', 1, false),

-- Worn piston rings parts
('660e8400-e29b-41d4-a716-446655440038', 'part_020', 3, false),
('660e8400-e29b-41d4-a716-446655440038', 'part_023', 1, false),

-- Burned valves parts
('660e8400-e29b-41d4-a716-446655440039', 'part_020', 2, false),
('660e8400-e29b-41d4-a716-446655440039', 'part_023', 1, false),

-- Worn camshaft parts
('660e8400-e29b-41d4-a716-446655440040', 'part_020', 2, false),
('660e8400-e29b-41d4-a716-446655440040', 'part_023', 1, false),

-- Faulty thermostat parts
('660e8400-e29b-41d4-a716-446655440041', 'part_026', 1, true),

-- Clogged radiator parts
('660e8400-e29b-41d4-a716-446655440042', 'part_024', 2, false),
('660e8400-e29b-41d4-a716-446655440042', 'part_027', 1, false),

-- Faulty water pump parts
('660e8400-e29b-41d4-a716-446655440043', 'part_024', 1, false),

-- Low oil level parts
('660e8400-e29b-41d4-a716-446655440044', 'part_020', 1, true),
('660e8400-e29b-41d4-a716-446655440044', 'part_023', 1, true),

-- Dirty oil parts
('660e8400-e29b-41d4-a716-446655440045', 'part_020', 1, true),
('660e8400-e29b-41d4-a716-446655440045', 'part_023', 1, true),

-- Faulty oil pump parts
('660e8400-e29b-41d4-a716-446655440046', 'part_020', 1, false),
('660e8400-e29b-41d4-a716-446655440046', 'part_023', 1, false),

-- Worn clutch plates parts
('660e8400-e29b-41d4-a716-446655440047', 'part_042', 1, true),

-- Faulty clutch cable parts
('660e8400-e29b-41d4-a716-446655440048', 'part_044', 1, true),

-- Worn transmission gears parts
('660e8400-e29b-41d4-a716-446655440049', 'part_045', 2, false),
('660e8400-e29b-41d4-a716-446655440049', 'part_046', 1, false),

-- Low transmission fluid parts
('660e8400-e29b-41d4-a716-446655440050', 'part_045', 1, true),

-- Dirty transmission fluid parts
('660e8400-e29b-41d4-a716-446655440051', 'part_045', 1, true),
('660e8400-e29b-41d4-a716-446655440051', 'part_046', 1, true),

-- Faulty shift mechanism parts
('660e8400-e29b-41d4-a716-446655440052', 'part_044', 1, false),

-- Punctured tire parts
('660e8400-e29b-41d4-a716-446655440053', 'part_047', 1, true),
('660e8400-e29b-41d4-a716-446655440053', 'part_051', 1, false),

-- Worn tire tread parts
('660e8400-e29b-41d4-a716-446655440054', 'part_047', 1, true),

-- Uneven tire wear parts
('660e8400-e29b-41d4-a716-446655440055', 'part_047', 1, true),
('660e8400-e29b-41d4-a716-446655440055', 'part_056', 1, false),

-- Low tire pressure parts
('660e8400-e29b-41d4-a716-446655440056', 'part_051', 1, false),

-- Bent rim parts
('660e8400-e29b-41d4-a716-446655440057', 'part_047', 1, true),

-- Faulty tire valve parts
('660e8400-e29b-41d4-a716-446655440058', 'part_051', 1, false),

-- Faulty ABS sensor parts
('660e8400-e29b-41d4-a716-446655440059', 'part_028', 1, false),

-- Bad ABS module parts
('660e8400-e29b-41d4-a716-446655440060', 'part_028', 1, false),

-- Faulty brake light switch parts
('660e8400-e29b-41d4-a716-446655440061', 'part_034', 1, false),

-- Worn seat material parts
('660e8400-e29b-41d4-a716-446655440062', 'part_066', 1, false),

-- Loose mirror mount parts
('660e8400-e29b-41d4-a716-446655440063', 'part_065', 1, false),

-- Faulty horn switch parts
('660e8400-e29b-41d4-a716-446655440064', 'part_064', 1, true);
