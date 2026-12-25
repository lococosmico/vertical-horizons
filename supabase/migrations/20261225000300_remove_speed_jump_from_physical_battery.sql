-- Remove the countermovement jump from the active My Progress physical battery.
-- Keep historical protocol and result rows intact so existing records remain readable.
UPDATE public.training_test_protocol_versions
SET is_current = false
WHERE test_id = 'saut-contre-mouvement'
  AND is_current = true;

UPDATE public.training_test_catalog
SET published = false,
    updated_at = now()
WHERE id = 'saut-contre-mouvement'
  AND published = true;
