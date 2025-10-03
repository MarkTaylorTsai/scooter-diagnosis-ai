-- Seed data for symptom_phrases table
-- Multi-language phrase variations for symptoms

INSERT INTO symptom_phrases (symptom_id, phrase, language) VALUES
-- Engine won't start - English phrases
('550e8400-e29b-41d4-a716-446655440001', 'engine won''t start', 'en'),
('550e8400-e29b-41d4-a716-446655440001', 'won''t start', 'en'),
('550e8400-e29b-41d4-a716-446655440001', 'doesn''t start', 'en'),
('550e8400-e29b-41d4-a716-446655440001', 'not starting', 'en'),
('550e8400-e29b-41d4-a716-446655440001', 'engine dead', 'en'),
('550e8400-e29b-41d4-a716-446655440001', 'no start', 'en'),
('550e8400-e29b-41d4-a716-446655440001', 'startup problem', 'en'),
('550e8400-e29b-41d4-a716-446655440001', 'cranking but not starting', 'en'),

-- Engine starts but dies immediately - English phrases
('550e8400-e29b-41d4-a716-446655440002', 'starts then dies', 'en'),
('550e8400-e29b-41d4-a716-446655440002', 'dies immediately', 'en'),
('550e8400-e29b-41d4-a716-446655440002', 'starts and stops', 'en'),
('550e8400-e29b-41d4-a716-446655440002', 'won''t stay running', 'en'),
('550e8400-e29b-41d4-a716-446655440002', 'cuts out right away', 'en'),
('550e8400-e29b-41d4-a716-446655440002', 'stalls immediately', 'en'),

-- Engine runs rough - English phrases
('550e8400-e29b-41d4-a716-446655440003', 'runs rough', 'en'),
('550e8400-e29b-41d4-a716-446655440003', 'misfiring', 'en'),
('550e8400-e29b-41d4-a716-446655440003', 'stuttering', 'en'),
('550e8400-e29b-41d4-a716-446655440003', 'backfiring', 'en'),
('550e8400-e29b-41d4-a716-446655440003', 'irregular firing', 'en'),
('550e8400-e29b-41d4-a716-446655440003', 'engine sputtering', 'en'),

-- Engine overheats - English phrases
('550e8400-e29b-41d4-a716-446655440004', 'overheating', 'en'),
('550e8400-e29b-41d4-a716-446655440004', 'running hot', 'en'),
('550e8400-e29b-41d4-a716-446655440004', 'temperature too high', 'en'),
('550e8400-e29b-41d4-a716-446655440004', 'engine hot', 'en'),
('550e8400-e29b-41d4-a716-446655440004', 'overheats', 'en'),

-- Engine unusual noises - English phrases
('550e8400-e29b-41d4-a716-446655440005', 'knocking sound', 'en'),
('550e8400-e29b-41d4-a716-446655440005', 'rattling', 'en'),
('550e8400-e29b-41d4-a716-446655440005', 'grinding noise', 'en'),
('550e8400-e29b-41d4-a716-446655440005', 'unusual engine noise', 'en'),
('550e8400-e29b-41d4-a716-446655440005', 'engine noise', 'en'),
('550e8400-e29b-41d4-a716-446655440005', 'strange sounds', 'en'),

-- Battery won't charge - English phrases
('550e8400-e29b-41d4-a716-446655440006', 'battery won''t charge', 'en'),
('550e8400-e29b-41d4-a716-446655440006', 'not charging', 'en'),
('550e8400-e29b-41d4-a716-446655440006', 'charging problem', 'en'),
('550e8400-e29b-41d4-a716-446655440006', 'battery dead', 'en'),
('550e8400-e29b-41d4-a716-446655440006', 'won''t hold charge', 'en'),

-- Lights don't work - English phrases
('550e8400-e29b-41d4-a716-446655440007', 'lights don''t work', 'en'),
('550e8400-e29b-41d4-a716-446655440007', 'headlights out', 'en'),
('550e8400-e29b-41d4-a716-446655440007', 'taillights not working', 'en'),
('550e8400-e29b-41d4-a716-446655440007', 'turn signals not working', 'en'),
('550e8400-e29b-41d4-a716-446655440007', 'lights broken', 'en'),

-- Horn doesn't work - English phrases
('550e8400-e29b-41d4-a716-446655440008', 'horn doesn''t work', 'en'),
('550e8400-e29b-41d4-a716-446655440008', 'horn broken', 'en'),
('550e8400-e29b-41d4-a716-446655440008', 'no horn sound', 'en'),
('550e8400-e29b-41d4-a716-446655440008', 'horn not working', 'en'),

-- Dashboard lights flicker - English phrases
('550e8400-e29b-41d4-a716-446655440009', 'dashboard flickering', 'en'),
('550e8400-e29b-41d4-a716-446655440009', 'gauges flicker', 'en'),
('550e8400-e29b-41d4-a716-446655440009', 'dashboard dim', 'en'),
('550e8400-e29b-41d4-a716-446655440009', 'lights flickering', 'en'),

-- Starter motor doesn't engage - English phrases
('550e8400-e29b-41d4-a716-446655440010', 'starter not working', 'en'),
('550e8400-e29b-41d4-a716-446655440010', 'starter motor problem', 'en'),
('550e8400-e29b-41d4-a716-446655440010', 'won''t crank', 'en'),
('550e8400-e29b-41d4-a716-446655440010', 'starter dead', 'en'),

-- Brakes don't work properly - English phrases
('550e8400-e29b-41d4-a716-446655440011', 'brakes don''t work', 'en'),
('550e8400-e29b-41d4-a716-446655440011', 'braking problem', 'en'),
('550e8400-e29b-41d4-a716-446655440011', 'brakes weak', 'en'),
('550e8400-e29b-41d4-a716-446655440011', 'won''t stop', 'en'),
('550e8400-e29b-41d4-a716-446655440011', 'brake failure', 'en'),

-- Brakes squeak or grind - English phrases
('550e8400-e29b-41d4-a716-446655440012', 'brakes squeak', 'en'),
('550e8400-e29b-41d4-a716-446655440012', 'brakes grinding', 'en'),
('550e8400-e29b-41d4-a716-446655440012', 'squeaky brakes', 'en'),
('550e8400-e29b-41d4-a716-446655440012', 'brake noise', 'en'),

-- Steering feels loose - English phrases
('550e8400-e29b-41d4-a716-446655440013', 'steering loose', 'en'),
('550e8400-e29b-41d4-a716-446655440013', 'handlebar wobbly', 'en'),
('550e8400-e29b-41d4-a716-446655440013', 'steering problem', 'en'),
('550e8400-e29b-41d4-a716-446655440013', 'loose steering', 'en'),

-- Suspension problems - English phrases
('550e8400-e29b-41d4-a716-446655440014', 'suspension problem', 'en'),
('550e8400-e29b-41d4-a716-446655440014', 'too stiff', 'en'),
('550e8400-e29b-41d4-a716-446655440014', 'too soft', 'en'),
('550e8400-e29b-41d4-a716-446655440014', 'suspension noise', 'en'),
('550e8400-e29b-41d4-a716-446655440014', 'bouncy ride', 'en'),

-- Tire problems - English phrases
('550e8400-e29b-41d4-a716-446655440015', 'tire problems', 'en'),
('550e8400-e29b-41d4-a716-446655440015', 'flat tire', 'en'),
('550e8400-e29b-41d4-a716-446655440015', 'tire worn', 'en'),
('550e8400-e29b-41d4-a716-446655440015', 'tire damage', 'en'),
('550e8400-e29b-41d4-a716-446655440015', 'tire wear', 'en'),

-- Fuel leak - English phrases
('550e8400-e29b-41d4-a716-446655440016', 'fuel leak', 'en'),
('550e8400-e29b-41d4-a716-446655440016', 'gas leak', 'en'),
('550e8400-e29b-41d4-a716-446655440016', 'leaking fuel', 'en'),
('550e8400-e29b-41d4-a716-446655440016', 'fuel dripping', 'en'),

-- Poor fuel economy - English phrases
('550e8400-e29b-41d4-a716-446655440017', 'poor fuel economy', 'en'),
('550e8400-e29b-41d4-a716-446655440017', 'uses too much gas', 'en'),
('550e8400-e29b-41d4-a716-446655440017', 'bad mileage', 'en'),
('550e8400-e29b-41d4-a716-446655440017', 'fuel consumption high', 'en'),

-- Loss of power - English phrases
('550e8400-e29b-41d4-a716-446655440025', 'loss of power', 'en'),
('550e8400-e29b-41d4-a716-446655440025', 'no power', 'en'),
('550e8400-e29b-41d4-a716-446655440025', 'weak performance', 'en'),
('550e8400-e29b-41d4-a716-446655440025', 'underpowered', 'en'),

-- Poor acceleration - English phrases
('550e8400-e29b-41d4-a716-446655440026', 'poor acceleration', 'en'),
('550e8400-e29b-41d4-a716-446655440026', 'slow acceleration', 'en'),
('550e8400-e29b-41d4-a716-446655440026', 'hesitates', 'en'),
('550e8400-e29b-41d4-a716-446655440026', 'sluggish', 'en'),

-- Engine stalls at idle - English phrases
('550e8400-e29b-41d4-a716-446655440028', 'stalls at idle', 'en'),
('550e8400-e29b-41d4-a716-446655440028', 'dies at idle', 'en'),
('550e8400-e29b-41d4-a716-446655440028', 'idle problem', 'en'),
('550e8400-e29b-41d4-a716-446655440028', 'won''t idle', 'en'),

-- Rough idle - English phrases
('550e8400-e29b-41d4-a716-446655440029', 'rough idle', 'en'),
('550e8400-e29b-41d4-a716-446655440029', 'idles rough', 'en'),
('550e8400-e29b-41d4-a716-446655440029', 'uneven idle', 'en'),
('550e8400-e29b-41d4-a716-446655440029', 'idle inconsistent', 'en'),

-- Safety systems not working - English phrases
('550e8400-e29b-41d4-a716-446655440030', 'safety systems not working', 'en'),
('550e8400-e29b-41d4-a716-446655440030', 'ABS not working', 'en'),
('550e8400-e29b-41d4-a716-446655440030', 'stability control off', 'en'),
('550e8400-e29b-41d4-a716-446655440030', 'safety features broken', 'en'),

-- Mirrors loose or broken - English phrases
('550e8400-e29b-41d4-a716-446655440031', 'mirrors loose', 'en'),
('550e8400-e29b-41d4-a716-446655440031', 'mirrors broken', 'en'),
('550e8400-e29b-41d4-a716-446655440031', 'mirror problem', 'en'),
('550e8400-e29b-41d4-a716-446655440031', 'side mirrors loose', 'en'),

-- Wheels wobble - English phrases
('550e8400-e29b-41d4-a716-446655440034', 'wheels wobble', 'en'),
('550e8400-e29b-41d4-a716-446655440034', 'wobbly wheels', 'en'),
('550e8400-e29b-41d4-a716-446655440034', 'wheel play', 'en'),
('550e8400-e29b-41d4-a716-446655440034', 'wheels loose', 'en');
