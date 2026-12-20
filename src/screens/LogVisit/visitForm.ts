import { mixed, object, string } from 'yup';
import { outcomes, type Draft } from '../../visits';

export type VisitFormValues = {
  shop: string;
  outcome: Draft['outcome'] | '';
  note: string;
};

export const initialValues: VisitFormValues = {
  shop: '',
  outcome: '',
  note: '',
};

export const visitSchema = object({
  shop: string()
    .trim()
    .required('Enter a shop name.')
    .max(120, 'Use 120 characters or fewer for the shop name.'),
  outcome: mixed<Draft['outcome']>()
    .oneOf(outcomes, 'Choose a visit outcome.')
    .required('Choose a visit outcome.'),
  note: string()
    .trim()
    .max(1000, 'Use 1,000 characters or fewer for the note.'),
});
