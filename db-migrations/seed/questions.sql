-- Seed data for questions table
-- Diagnostic questions for disambiguation

INSERT INTO questions (id, symptom_id, text, type, order_priority) VALUES
-- Questions for Engine won't start
('770e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'When you turn the key, do you hear any clicking sounds?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'Does the engine make any sound when you try to start it?', 'multiple_choice', 2),
('770e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440001', 'How long has the scooter been sitting unused?', 'multiple_choice', 3),
('770e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440001', 'Are the dashboard lights working when you turn the key?', 'yes_no', 4),

-- Questions for Engine starts but dies immediately
('770e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440002', 'Does the engine run for a few seconds before dying?', 'yes_no', 1),
('770e8400-e29b-41d4-a716-446655440006', '550e8400-e29b-41d4-a716-446655440002', 'Can you keep it running by giving it gas?', 'yes_no', 2),
('770e8400-e29b-41d4-a716-446655440007', '550e8400-e29b-41d4-a716-446655440002', 'Does it die immediately or after a few seconds?', 'multiple_choice', 3),
('770e8400-e29b-41d4-a716-446655440008', '550e8400-e29b-41d4-a716-446655440002', 'Have you recently run out of fuel?', 'yes_no', 4),

-- Questions for Engine runs rough
('770e8400-e29b-41d4-a716-446655440009', '550e8400-e29b-41d4-a716-446655440003', 'Does the rough running happen at idle or while driving?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440010', '550e8400-e29b-41d4-a716-446655440003', 'Is there any black smoke coming from the exhaust?', 'yes_no', 2),
('770e8400-e29b-41d4-a716-446655440011', '550e8400-e29b-41d4-a716-446655440003', 'Does the problem get worse when accelerating?', 'yes_no', 3),
('770e8400-e29b-41d4-a716-446655440012', '550e8400-e29b-41d4-a716-446655440003', 'When did you last change the spark plug?', 'multiple_choice', 4),

-- Questions for Engine overheats
('770e8400-e29b-41d4-a716-446655440013', '550e8400-e29b-41d4-a716-446655440004', 'Does the overheating happen during normal riding or only in traffic?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440014', '550e8400-e29b-41d4-a716-446655440004', 'Is there any coolant leaking under the scooter?', 'yes_no', 2),
('770e8400-e29b-41d4-a716-446655440015', '550e8400-e29b-41d4-a716-446655440004', 'When did you last check the coolant level?', 'multiple_choice', 3),
('770e8400-e29b-41d4-a716-446655440016', '550e8400-e29b-41d4-a716-446655440004', 'Does the temperature gauge show overheating?', 'yes_no', 4),

-- Questions for Engine unusual noises
('770e8400-e29b-41d4-a716-446655440017', '550e8400-e29b-41d4-a716-446655440005', 'What type of noise do you hear?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440018', '550e8400-e29b-41d4-a716-446655440005', 'Does the noise get louder when you accelerate?', 'yes_no', 2),
('770e8400-e29b-41d4-a716-446655440019', '550e8400-e29b-41d4-a716-446655440005', 'Is the noise constant or does it come and go?', 'multiple_choice', 3),
('770e8400-e29b-41d4-a716-446655440020', '550e8400-e29b-41d4-a716-446655440005', 'Does the noise change with engine speed?', 'yes_no', 4),

-- Questions for Battery won't charge
('770e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440006', 'How old is the battery?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440006', 'Does the battery hold a charge when you charge it externally?', 'yes_no', 2),
('770e8400-e29b-41d4-a716-446655440023', '550e8400-e29b-41d4-a716-446655440006', 'Are the battery terminals clean and tight?', 'yes_no', 3),
('770e8400-e29b-41d4-a716-446655440024', '550e8400-e29b-41d4-a716-446655440006', 'Does the charging light come on when the engine is running?', 'yes_no', 4),

-- Questions for Lights don't work
('770e8400-e29b-41d4-a716-446655440025', '550e8400-e29b-41d4-a716-446655440007', 'Which lights are not working?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440026', '550e8400-e29b-41d4-a716-446655440007', 'Do the lights work sometimes or never?', 'multiple_choice', 2),
('770e8400-e29b-41d4-a716-446655440027', '550e8400-e29b-41d4-a716-446655440007', 'Are the light bulbs visibly damaged or burned out?', 'yes_no', 3),
('770e8400-e29b-41d4-a716-446655440028', '550e8400-e29b-41d4-a716-446655440007', 'Do other electrical components work normally?', 'yes_no', 4),

-- Questions for Brakes don't work properly
('770e8400-e29b-41d4-a716-446655440029', '550e8400-e29b-41d4-a716-446655440011', 'Do the brakes feel spongy or hard to press?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440030', '550e8400-e29b-41d4-a716-446655440011', 'Is there any brake fluid visible under the scooter?', 'yes_no', 2),
('770e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440011', 'When did you last have the brakes serviced?', 'multiple_choice', 3),
('770e8400-e29b-41d4-a716-446655440032', '550e8400-e29b-41d4-a716-446655440011', 'Do the brakes work better after pumping them?', 'yes_no', 4),

-- Questions for Brakes squeak or grind
('770e8400-e29b-41d4-a716-446655440033', '550e8400-e29b-41d4-a716-446655440012', 'Does the noise happen when you first apply the brakes?', 'yes_no', 1),
('770e8400-e29b-41d4-a716-446655440034', '550e8400-e29b-41d4-a716-446655440012', 'Is the noise constant or only sometimes?', 'multiple_choice', 2),
('770e8400-e29b-41d4-a716-446655440035', '550e8400-e29b-41d4-a716-446655440012', 'Does the noise get worse when braking hard?', 'yes_no', 3),
('770e8400-e29b-41d4-a716-446655440036', '550e8400-e29b-41d4-a716-446655440012', 'When did you last replace the brake pads?', 'multiple_choice', 4),

-- Questions for Steering feels loose
('770e8400-e29b-41d4-a716-446655440037', '550e8400-e29b-41d4-a716-446655440013', 'Does the steering feel loose at all speeds or just at low speeds?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440038', '550e8400-e29b-41d4-a716-446655440013', 'Do you feel any vibration in the handlebars?', 'yes_no', 2),
('770e8400-e29b-41d4-a716-446655440039', '550e8400-e29b-41d4-a716-446655440013', 'Has the scooter been in any accidents recently?', 'yes_no', 3),
('770e8400-e29b-41d4-a716-446655440040', '550e8400-e29b-41d4-a716-446655440013', 'Does the steering feel loose in both directions?', 'yes_no', 4),

-- Questions for Suspension problems
('770e8400-e29b-41d4-a716-446655440041', '550e8400-e29b-41d4-a716-446655440014', 'Does the suspension feel too stiff or too soft?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440042', '550e8400-e29b-41d4-a716-446655440014', 'Do you hear any noises from the suspension?', 'yes_no', 2),
('770e8400-e29b-41d4-a716-446655440043', '550e8400-e29b-41d4-a716-446655440014', 'Does the problem get worse with a passenger?', 'yes_no', 3),
('770e8400-e29b-41d4-a716-446655440044', '550e8400-e29b-41d4-a716-446655440014', 'When did you last have the suspension serviced?', 'multiple_choice', 4),

-- Questions for Tire problems
('770e8400-e29b-41d4-a716-446655440045', '550e8400-e29b-41d4-a716-446655440015', 'What type of tire problem are you experiencing?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440046', '550e8400-e29b-41d4-a716-446655440015', 'How old are the tires?', 'multiple_choice', 2),
('770e8400-e29b-41d4-a716-446655440047', '550e8400-e29b-41d4-a716-446655440015', 'Is the tire pressure correct?', 'yes_no', 3),
('770e8400-e29b-41d4-a716-446655440048', '550e8400-e29b-41d4-a716-446655440015', 'Are the tires wearing evenly?', 'yes_no', 4),

-- Questions for Fuel leak
('770e8400-e29b-41d4-a716-446655440049', '550e8400-e29b-41d4-a716-446655440016', 'Where do you see the fuel leak?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440050', '550e8400-e29b-41d4-a716-446655440016', 'Does the leak happen when the scooter is running or when parked?', 'multiple_choice', 2),
('770e8400-e29b-41d4-a716-446655440051', '550e8400-e29b-41d4-a716-446655440016', 'How much fuel is leaking?', 'multiple_choice', 3),
('770e8400-e29b-41d4-a716-446655440052', '550e8400-e29b-41d4-a716-446655440016', 'Can you smell fuel when the scooter is parked?', 'yes_no', 4),

-- Questions for Loss of power
('770e8400-e29b-41d4-a716-446655440053', '550e8400-e29b-41d4-a716-446655440025', 'Does the power loss happen gradually or suddenly?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440054', '550e8400-e29b-41d4-a716-446655440025', 'Does the problem get worse when going uphill?', 'yes_no', 2),
('770e8400-e29b-41d4-a716-446655440055', '550e8400-e29b-41d4-a716-446655440025', 'Does the engine run smoothly or roughly?', 'multiple_choice', 3),
('770e8400-e29b-41d4-a716-446655440056', '550e8400-e29b-41d4-a716-446655440025', 'When did you last change the air filter?', 'multiple_choice', 4),

-- Questions for Poor acceleration
('770e8400-e29b-41d4-a716-446655440057', '550e8400-e29b-41d4-a716-446655440026', 'Does the acceleration problem happen from a stop or at higher speeds?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440058', '550e8400-e29b-41d4-a716-446655440026', 'Does the engine hesitate when you give it gas?', 'yes_no', 2),
('770e8400-e29b-41d4-a716-446655440059', '550e8400-e29b-41d4-a716-446655440026', 'Does the problem get worse with a passenger?', 'yes_no', 3),
('770e8400-e29b-41d4-a716-446655440060', '550e8400-e29b-41d4-a716-446655440026', 'When did you last service the carburetor?', 'multiple_choice', 4),

-- Questions for Engine stalls at idle
('770e8400-e29b-41d4-a716-446655440061', '550e8400-e29b-41d4-a716-446655440028', 'Does the engine stall immediately or after a few seconds?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440062', '550e8400-e29b-41d4-a716-446655440028', 'Can you keep it running by giving it a little gas?', 'yes_no', 2),
('770e8400-e29b-41d4-a716-446655440063', '550e8400-e29b-41d4-a716-446655440028', 'Does the problem happen when the engine is cold or hot?', 'multiple_choice', 3),
('770e8400-e29b-41d4-a716-446655440064', '550e8400-e29b-41d4-a716-446655440028', 'When did you last adjust the idle speed?', 'multiple_choice', 4),

-- Questions for Rough idle
('770e8400-e29b-41d4-a716-446655440065', '550e8400-e29b-41d4-a716-446655440029', 'Does the rough idle happen when the engine is cold or hot?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440066', '550e8400-e29b-41d4-a716-446655440029', 'Does the idle speed fluctuate up and down?', 'yes_no', 2),
('770e8400-e29b-41d4-a716-446655440067', '550e8400-e29b-41d4-a716-446655440029', 'Can you hear any unusual sounds from the engine?', 'yes_no', 3),
('770e8400-e29b-41d4-a716-446655440068', '550e8400-e29b-41d4-a716-446655440029', 'When did you last clean the carburetor?', 'multiple_choice', 4),

-- Questions for Safety systems not working
('770e8400-e29b-41d4-a716-446655440069', '550e8400-e29b-41d4-a716-446655440030', 'Which safety system is not working?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440070', '550e8400-e29b-41d4-a716-446655440030', 'Does the system work sometimes or never?', 'multiple_choice', 2),
('770e8400-e29b-41d4-a716-446655440071', '550e8400-e29b-41d4-a716-446655440030', 'Are there any warning lights on the dashboard?', 'yes_no', 3),
('770e8400-e29b-41d4-a716-446655440072', '550e8400-e29b-41d4-a716-446655440030', 'When did you last have the safety systems checked?', 'multiple_choice', 4),

-- Questions for Mirrors loose or broken
('770e8400-e29b-41d4-a716-446655440073', '550e8400-e29b-41d4-a716-446655440031', 'Are the mirrors loose or completely broken?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440074', '550e8400-e29b-41d4-a716-446655440031', 'Can you tighten the mirrors or do they need replacement?', 'multiple_choice', 2),
('770e8400-e29b-41d4-a716-446655440075', '550e8400-e29b-41d4-a716-446655440031', 'Has the scooter been dropped recently?', 'yes_no', 3),
('770e8400-e29b-41d4-a716-446655440076', '550e8400-e29b-41d4-a716-446655440031', 'Do the mirrors vibrate while riding?', 'yes_no', 4),

-- Questions for Wheels wobble
('770e8400-e29b-41d4-a716-446655440077', '550e8400-e29b-41d4-a716-446655440034', 'Does the wobble happen at all speeds or just at certain speeds?', 'multiple_choice', 1),
('770e8400-e29b-41d4-a716-446655440078', '550e8400-e29b-41d4-a716-446655440034', 'Is the wobble in the front wheel, rear wheel, or both?', 'multiple_choice', 2),
('770e8400-e29b-41d4-a716-446655440079', '550e8400-e29b-41d4-a716-446655440034', 'Does the wobble get worse when braking?', 'yes_no', 3),
('770e8400-e29b-41d4-a716-446655440080', '550e8400-e29b-41d4-a716-446655440034', 'When did you last have the wheels balanced?', 'multiple_choice', 4);
