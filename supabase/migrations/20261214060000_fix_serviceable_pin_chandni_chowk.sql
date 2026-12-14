-- The warehouse's serviceable PIN was still recorded as the old Chandni
-- Chowk address (110006) after the company address moved to Gazipur,
-- East Delhi. Correct the live data to match the current business profile.
UPDATE serviceable_pins
SET pin = '110096', area_name = 'Gazipur, East Delhi — warehouse'
WHERE pin = '110006';
