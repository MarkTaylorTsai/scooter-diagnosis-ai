-- Seed data for question_answers table
-- Answer options with evidence scores for diagnostic questions

INSERT INTO question_answers (question_id, key, text, next_question_id, points_to_cause_id, evidence_score) VALUES
-- Answers for "When you turn the key, do you hear any clicking sounds?" (Engine won't start)
('770e8400-e29b-41d4-a716-446655440001', 'yes_clicking', 'Yes, I hear clicking sounds', '770e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440001', 0.8),
('770e8400-e29b-41d4-a716-446655440001', 'no_clicking', 'No clicking sounds', '770e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440002', 0.7),
('770e8400-e29b-41d4-a716-446655440001', 'no_sound', 'No sound at all', '770e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440015', 0.6),

-- Answers for "Does the engine make any sound when you try to start it?" (Engine won't start)
('770e8400-e29b-41d4-a716-446655440002', 'cranking_sound', 'Yes, it cranks but won''t start', '770e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440003', 0.8),
('770e8400-e29b-41d4-a716-446655440002', 'no_cranking', 'No cranking sound', '770e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440002', 0.9),
('770e8400-e29b-41d4-a716-446655440002', 'weak_cranking', 'Weak cranking sound', '770e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440001', 0.7),

-- Answers for "How long has the scooter been sitting unused?" (Engine won't start)
('770e8400-e29b-41d4-a716-446655440003', 'few_days', 'A few days', '770e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440001', 0.3),
('770e8400-e29b-41d4-a716-446655440003', 'few_weeks', 'A few weeks', '770e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440001', 0.6),
('770e8400-e29b-41d4-a716-446655440003', 'few_months', 'A few months', '770e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440001', 0.8),
('770e8400-e29b-41d4-a716-446655440003', 'over_year', 'Over a year', '770e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440001', 0.9),

-- Answers for "Are the dashboard lights working when you turn the key?" (Engine won't start)
('770e8400-e29b-41d4-a716-446655440004', 'yes_lights', 'Yes, dashboard lights work', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440003', 0.4),
('770e8400-e29b-41d4-a716-446655440004', 'no_lights', 'No, dashboard lights don''t work', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 0.9),
('770e8400-e29b-41d4-a716-446655440004', 'dim_lights', 'Dashboard lights are dim', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 0.7),

-- Answers for "Does the engine run for a few seconds before dying?" (Engine starts but dies)
('770e8400-e29b-41d4-a716-446655440005', 'yes_few_seconds', 'Yes, runs for a few seconds', '770e8400-e29b-41d4-a716-446655440006', '660e8400-e29b-41d4-a716-446655440004', 0.8),
('770e8400-e29b-41d4-a716-446655440005', 'no_immediately', 'No, dies immediately', '770e8400-e29b-41d4-a716-446655440006', '660e8400-e29b-41d4-a716-446655440007', 0.7),
('770e8400-e29b-41d4-a716-446655440005', 'no_sound', 'No sound at all', '770e8400-e29b-41d4-a716-446655440006', '660e8400-e29b-41d4-a716-446655440008', 0.6),

-- Answers for "Can you keep it running by giving it gas?" (Engine starts but dies)
('770e8400-e29b-41d4-a716-446655440006', 'yes_with_gas', 'Yes, runs with gas', '770e8400-e29b-41d4-a716-446655440007', '660e8400-e29b-41d4-a716-446655440007', 0.8),
('770e8400-e29b-41d4-a716-446655440006', 'no_even_gas', 'No, dies even with gas', '770e8400-e29b-41d4-a716-446655440007', '660e8400-e29b-41d4-a716-446655440003', 0.7),
('770e8400-e29b-41d4-a716-446655440006', 'sometimes', 'Sometimes it helps', '770e8400-e29b-41d4-a716-446655440007', '660e8400-e29b-41d4-a716-446655440005', 0.6),

-- Answers for "Does it die immediately or after a few seconds?" (Engine starts but dies)
('770e8400-e29b-41d4-a716-446655440007', 'immediately', 'Immediately', '770e8400-e29b-41d4-a716-446655440008', '660e8400-e29b-41d4-a716-446655440008', 0.8),
('770e8400-e29b-41d4-a716-446655440007', 'few_seconds', 'After a few seconds', '770e8400-e29b-41d4-a716-446655440008', '660e8400-e29b-41d4-a716-446655440004', 0.7),
('770e8400-e29b-41d4-a716-446655440007', 'varies', 'It varies', '770e8400-e29b-41d4-a716-446655440008', '660e8400-e29b-41d4-a716-446655440005', 0.6),

-- Answers for "Have you recently run out of fuel?" (Engine starts but dies)
('770e8400-e29b-41d4-a716-446655440008', 'yes_out_fuel', 'Yes, recently ran out', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440004', 0.9),
('770e8400-e29b-41d4-a716-446655440008', 'no_fuel_ok', 'No, fuel level is fine', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440007', 0.3),
('770e8400-e29b-41d4-a716-446655440008', 'not_sure', 'Not sure about fuel level', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440004', 0.5),

-- Answers for "Does the rough running happen at idle or while driving?" (Engine runs rough)
('770e8400-e29b-41d4-a716-446655440009', 'at_idle', 'At idle', '770e8400-e29b-41d4-a716-446655440010', '660e8400-e29b-41d4-a716-446655440003', 0.7),
('770e8400-e29b-41d4-a716-446655440009', 'while_driving', 'While driving', '770e8400-e29b-41d4-a716-446655440010', '660e8400-e29b-41d4-a716-446655440005', 0.6),
('770e8400-e29b-41d4-a716-446655440009', 'both', 'Both idle and driving', '770e8400-e29b-41d4-a716-446655440010', '660e8400-e29b-41d4-a716-446655440006', 0.8),

-- Answers for "Is there any black smoke coming from the exhaust?" (Engine runs rough)
('770e8400-e29b-41d4-a716-446655440010', 'yes_black_smoke', 'Yes, black smoke', '770e8400-e29b-41d4-a716-446655440011', '660e8400-e29b-41d4-a716-446655440007', 0.9),
('770e8400-e29b-41d4-a716-446655440010', 'no_smoke', 'No smoke', '770e8400-e29b-41d4-a716-446655440011', '660e8400-e29b-41d4-a716-446655440003', 0.4),
('770e8400-e29b-41d4-a716-446655440010', 'white_smoke', 'White smoke', '770e8400-e29b-41d4-a716-446655440011', '660e8400-e29b-41d4-a716-446655440010', 0.6),

-- Answers for "Does the problem get worse when accelerating?" (Engine runs rough)
('770e8400-e29b-41d4-a716-446655440011', 'yes_worse_accel', 'Yes, gets worse', '770e8400-e29b-41d4-a716-446655440012', '660e8400-e29b-41d4-a716-446655440005', 0.7),
('770e8400-e29b-41d4-a716-446655440011', 'no_same', 'No, stays the same', '770e8400-e29b-41d4-a716-446655440012', '660e8400-e29b-41d4-a716-446655440003', 0.5),
('770e8400-e29b-41d4-a716-446655440011', 'better_accel', 'Gets better when accelerating', '770e8400-e29b-41d4-a716-446655440012', '660e8400-e29b-41d4-a716-446655440006', 0.6),

-- Answers for "When did you last change the spark plug?" (Engine runs rough)
('770e8400-e29b-41d4-a716-446655440012', 'recently', 'Recently (within 6 months)', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440006', 0.3),
('770e8400-e29b-41d4-a716-446655440012', 'over_year', 'Over a year ago', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440003', 0.8),
('770e8400-e29b-41d4-a716-446655440012', 'never', 'Never changed it', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440003', 0.9),
('770e8400-e29b-41d4-a716-446655440012', 'not_sure', 'Not sure', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440003', 0.6),

-- Answers for "Does the overheating happen during normal riding or only in traffic?" (Engine overheats)
('770e8400-e29b-41d4-a716-446655440013', 'normal_riding', 'During normal riding', '770e8400-e29b-41d4-a716-446655440014', '660e8400-e29b-41d4-a716-446655440041', 0.8),
('770e8400-e29b-41d4-a716-446655440013', 'traffic_only', 'Only in traffic', '770e8400-e29b-41d4-a716-446655440014', '660e8400-e29b-41d4-a716-446655440042', 0.7),
('770e8400-e29b-41d4-a716-446655440013', 'both', 'Both situations', '770e8400-e29b-41d4-a716-446655440014', '660e8400-e29b-41d4-a716-446655440043', 0.6),

-- Answers for "Is there any coolant leaking under the scooter?" (Engine overheats)
('770e8400-e29b-41d4-a716-446655440014', 'yes_coolant_leak', 'Yes, coolant leaking', '770e8400-e29b-41d4-a716-446655440015', '660e8400-e29b-41d4-a716-446655440042', 0.9),
('770e8400-e29b-41d4-a716-446655440014', 'no_leak', 'No leak visible', '770e8400-e29b-41d4-a716-446655440015', '660e8400-e29b-41d4-a716-446655440041', 0.4),
('770e8400-e29b-41d4-a716-446655440014', 'not_sure', 'Not sure', '770e8400-e29b-41d4-a716-446655440015', '660e8400-e29b-41d4-a716-446655440041', 0.5),

-- Answers for "When did you last check the coolant level?" (Engine overheats)
('770e8400-e29b-41d4-a716-446655440015', 'recently', 'Recently (within a month)', '770e8400-e29b-41d4-a716-446655440016', '660e8400-e29b-41d4-a716-446655440041', 0.3),
('770e8400-e29b-41d4-a716-446655440015', 'over_month', 'Over a month ago', '770e8400-e29b-41d4-a716-446655440016', '660e8400-e29b-41d4-a716-446655440041', 0.6),
('770e8400-e29b-41d4-a716-446655440015', 'never', 'Never checked', '770e8400-e29b-41d4-a716-446655440016', '660e8400-e29b-41d4-a716-446655440041', 0.8),
('770e8400-e29b-41d4-a716-446655440015', 'not_sure', 'Not sure', '770e8400-e29b-41d4-a716-446655440016', '660e8400-e29b-41d4-a716-446655440041', 0.5),

-- Answers for "Does the temperature gauge show overheating?" (Engine overheats)
('770e8400-e29b-41d4-a716-446655440016', 'yes_gauge_overheat', 'Yes, gauge shows overheating', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440041', 0.9),
('770e8400-e29b-41d4-a716-446655440016', 'no_gauge_normal', 'No, gauge shows normal', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440041', 0.2),
('770e8400-e29b-41d4-a716-446655440016', 'gauge_broken', 'Temperature gauge is broken', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440041', 0.5),

-- Answers for "What type of noise do you hear?" (Engine unusual noises)
('770e8400-e29b-41d4-a716-446655440017', 'knocking', 'Knocking sound', '770e8400-e29b-41d4-a716-446655440018', '660e8400-e29b-41d4-a716-446655440038', 0.8),
('770e8400-e29b-41d4-a716-446655440017', 'grinding', 'Grinding sound', '770e8400-e29b-41d4-a716-446655440018', '660e8400-e29b-41d4-a716-446655440040', 0.7),
('770e8400-e29b-41d4-a716-446655440017', 'rattling', 'Rattling sound', '770e8400-e29b-41d4-a716-446655440018', '660e8400-e29b-41d4-a716-446655440009', 0.6),
('770e8400-e29b-41d4-a716-446655440017', 'whining', 'Whining sound', '770e8400-e29b-41d4-a716-446655440018', '660e8400-e29b-41d4-a716-446655440046', 0.7),

-- Answers for "Does the noise get louder when you accelerate?" (Engine unusual noises)
('770e8400-e29b-41d4-a716-446655440018', 'yes_louder', 'Yes, gets louder', '770e8400-e29b-41d4-a716-446655440019', '660e8400-e29b-41d4-a716-446655440038', 0.8),
('770e8400-e29b-41d4-a716-446655440018', 'no_same', 'No, stays the same', '770e8400-e29b-41d4-a716-446655440019', '660e8400-e29b-41d4-a716-446655440040', 0.6),
('770e8400-e29b-41d4-a716-446655440018', 'quieter', 'Gets quieter when accelerating', '770e8400-e29b-41d4-a716-446655440019', '660e8400-e29b-41d4-a716-446655440009', 0.5),

-- Answers for "Is the noise constant or does it come and go?" (Engine unusual noises)
('770e8400-e29b-41d4-a716-446655440019', 'constant', 'Constant noise', '770e8400-e29b-41d4-a716-446655440020', '660e8400-e29b-41d4-a716-446655440038', 0.7),
('770e8400-e29b-41d4-a716-446655440019', 'comes_goes', 'Comes and goes', '770e8400-e29b-41d4-a716-446655440020', '660e8400-e29b-41d4-a716-446655440040', 0.6),
('770e8400-e29b-41d4-a716-446655440019', 'only_cold', 'Only when engine is cold', '770e8400-e29b-41d4-a716-446655440020', '660e8400-e29b-41d4-a716-446655440009', 0.5),

-- Answers for "Does the noise change with engine speed?" (Engine unusual noises)
('770e8400-e29b-41d4-a716-446655440020', 'yes_changes', 'Yes, changes with speed', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440038', 0.8),
('770e8400-e29b-41d4-a716-446655440020', 'no_same', 'No, stays the same', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440040', 0.6),
('770e8400-e29b-41d4-a716-446655440020', 'not_sure', 'Not sure', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440038', 0.5),

-- Answers for "How old is the battery?" (Battery won't charge)
('770e8400-e29b-41d4-a716-446655440021', 'under_year', 'Under a year', '770e8400-e29b-41d4-a716-446655440022', '660e8400-e29b-41d4-a716-446655440012', 0.3),
('770e8400-e29b-41d4-a716-446655440021', '1_2_years', '1-2 years', '770e8400-e29b-41d4-a716-446655440022', '660e8400-e29b-41d4-a716-446655440001', 0.6),
('770e8400-e29b-41d4-a716-446655440021', 'over_2_years', 'Over 2 years', '770e8400-e29b-41d4-a716-446655440022', '660e8400-e29b-41d4-a716-446655440001', 0.8),
('770e8400-e29b-41d4-a716-446655440021', 'not_sure', 'Not sure', '770e8400-e29b-41d4-a716-446655440022', '660e8400-e29b-41d4-a716-446655440001', 0.5),

-- Answers for "Does the battery hold a charge when you charge it externally?" (Battery won't charge)
('770e8400-e29b-41d4-a716-446655440022', 'yes_holds_charge', 'Yes, holds charge', '770e8400-e29b-41d4-a716-446655440023', '660e8400-e29b-41d4-a716-446655440012', 0.8),
('770e8400-e29b-41d4-a716-446655440022', 'no_won_hold', 'No, won''t hold charge', '770e8400-e29b-41d4-a716-446655440023', '660e8400-e29b-41d4-a716-446655440001', 0.9),
('770e8400-e29b-41d4-a716-446655440022', 'not_tried', 'Haven''t tried external charging', '770e8400-e29b-41d4-a716-446655440023', '660e8400-e29b-41d4-a716-446655440012', 0.5),

-- Answers for "Are the battery terminals clean and tight?" (Battery won't charge)
('770e8400-e29b-41d4-a716-446655440023', 'yes_clean_tight', 'Yes, clean and tight', '770e8400-e29b-41d4-a716-446655440024', '660e8400-e29b-41d4-a716-446655440012', 0.3),
('770e8400-e29b-41d4-a716-446655440023', 'no_corroded', 'No, corroded or loose', '770e8400-e29b-41d4-a716-446655440024', '660e8400-e29b-41d4-a716-446655440014', 0.8),
('770e8400-e29b-41d4-a716-446655440023', 'not_sure', 'Not sure', '770e8400-e29b-41d4-a716-446655440024', '660e8400-e29b-41d4-a716-446655440014', 0.5),

-- Answers for "Does the charging light come on when the engine is running?" (Battery won't charge)
('770e8400-e29b-41d4-a716-446655440024', 'yes_light_on', 'Yes, charging light is on', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 0.4),
('770e8400-e29b-41d4-a716-446655440024', 'no_light_off', 'No, charging light is off', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440012', 0.8),
('770e8400-e29b-41d4-a716-446655440024', 'no_light', 'No charging light on dashboard', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440012', 0.6),

-- Answers for "Which lights are not working?" (Lights don't work)
('770e8400-e29b-41d4-a716-446655440025', 'headlights', 'Headlights', '770e8400-e29b-41d4-a716-446655440026', '660e8400-e29b-41d4-a716-446655440016', 0.7),
('770e8400-e29b-41d4-a716-446655440025', 'taillights', 'Taillights', '770e8400-e29b-41d4-a716-446655440026', '660e8400-e29b-41d4-a716-446655440016', 0.7),
('770e8400-e29b-41d4-a716-446655440025', 'turn_signals', 'Turn signals', '770e8400-e29b-41d4-a716-446655440026', '660e8400-e29b-41d4-a716-446655440016', 0.7),
('770e8400-e29b-41d4-a716-446655440025', 'all_lights', 'All lights', '770e8400-e29b-41d4-a716-446655440026', '660e8400-e29b-41d4-a716-446655440011', 0.8),

-- Answers for "Do the lights work sometimes or never?" (Lights don't work)
('770e8400-e29b-41d4-a716-446655440026', 'sometimes', 'Sometimes work', '770e8400-e29b-41d4-a716-446655440027', '660e8400-e29b-41d4-a716-446655440014', 0.7),
('770e8400-e29b-41d4-a716-446655440026', 'never', 'Never work', '770e8400-e29b-41d4-a716-446655440027', '660e8400-e29b-41d4-a716-446655440016', 0.8),
('770e8400-e29b-41d4-a716-446655440026', 'intermittent', 'Intermittent', '770e8400-e29b-41d4-a716-446655440027', '660e8400-e29b-41d4-a716-446655440015', 0.6),

-- Answers for "Are the light bulbs visibly damaged or burned out?" (Lights don't work)
('770e8400-e29b-41d4-a716-446655440027', 'yes_damaged', 'Yes, bulbs are damaged', '770e8400-e29b-41d4-a716-446655440028', '660e8400-e29b-41d4-a716-446655440016', 0.9),
('770e8400-e29b-41d4-a716-446655440027', 'no_look_ok', 'No, bulbs look fine', '770e8400-e29b-41d4-a716-446655440028', '660e8400-e29b-41d4-a716-446655440011', 0.4),
('770e8400-e29b-41d4-a716-446655440027', 'not_sure', 'Not sure', '770e8400-e29b-41d4-a716-446655440028', '660e8400-e29b-41d4-a716-446655440016', 0.5),

-- Answers for "Do other electrical components work normally?" (Lights don't work)
('770e8400-e29b-41d4-a716-446655440028', 'yes_other_work', 'Yes, other components work', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440016', 0.6),
('770e8400-e29b-41d4-a716-446655440028', 'no_other_broken', 'No, other components also broken', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440011', 0.8),
('770e8400-e29b-41d4-a716-446655440028', 'not_sure', 'Not sure', '770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440011', 0.5);
