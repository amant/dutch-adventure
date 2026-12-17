import { readFileSync } from 'node:fs';
import { validValidation } from '../app/utils/courseValidation';
import { cohort } from './course/validation';

const files = process.argv.slice(2);
if (!files.length || new Set(files).size !== files.length)
  throw Error('Provide one distinct preview export per learner.');
const profiles = files.map((file, index) => {
  const { preview } = JSON.parse(readFileSync(file, 'utf8'));
  if (preview?.schemaVersion !== 1 || !validValidation(preview.validation))
    throw Error('Invalid validation export at position ' + (index + 1));
  return preview.validation.placement;
});
const now = Date.now();
console.log(
  JSON.stringify(
    { asOf: new Date(now).toISOString(), profiles: profiles.length, skills: cohort(profiles, now) },
    null,
    2,
  ),
);
