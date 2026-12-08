import React from 'react';
import { basename } from 'path';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { LaravelReactI18nProvider, useLaravelReactI18n } from '../src';
import ReplacementsInterface from '../src/interfaces/replacements';
import { clientFile } from './jest-setup';

const locales = ['de', 'en', 'fr', 'it', 'nl', 'uk'];

const tHookCases: [string, undefined | ReplacementsInterface, string | []][] = [
  ['130 Days', undefined, '130 Days'],
  [':amount Total', { amount: 'ten' }, 'Ten Total'],
  [':amount Total', { amount: 12 }, '12 Total'],
  ['Accept Invitation', undefined, 'Accept Invitation'],

  ['validation.accepted', { attribute: 'your' }, 'The your field must be accepted.'],
  ['validation.accepted', undefined, 'The :attribute field must be accepted.'],
  [
    'validation.between.array',
    { attribute: '"my custom"', min: 1, max: 10 },
    'The "my custom" field must have between 1 and 10 items.'
  ],
  ['validation.between.array', undefined, 'The :attribute field must have between :min and :max items.'],
  ['validation.custom.attribute-name.rule-name', undefined, 'custom-message'],
  ['validation.attributes', undefined, []],

  ['custom.Welcome', undefined, 'Welcome'],
  ['custom.sub_level1.text', undefined, "I'm sub level 1"],
  ['custom.sub_level1.sub_level2.text', undefined, "I'm sub level 2"],
  ['custom.sub_level1.sub_level2.sub_level3.text', undefined, "I'm sub level 3"],
  ['custom.sub_level1.sub_level2.sub_level3.sub_level4.text', undefined, "I'm sub level 4"]
];

const tChoiceHookCases: [string, number, undefined | ReplacementsInterface, string][] = [
  ['custom.apple_count', 1, undefined, '1 apple'],
  ['custom.apple_count', 10, undefined, '10 apples'],
  ['custom.min_ago', 1, undefined, '1 minute ago'],
  ['custom.min_ago', 4, undefined, '4 minutes ago'],
  ['custom.min_left_for_reason', 1, undefined, '1 minute left for :reason'],
  ['custom.min_left_for_reason', 1, { reason: 'auto logout' }, '1 minute left for auto logout'],
  ['custom.min_left_for_reason', 15, { reason: 'auto logout' }, '15 minutes left for auto logout']
];

function Probe() {
  const { t, loading, setLocale } = useLaravelReactI18n();

  return (
    <>
      <div data-testid="output">{loading ? 'loading' : t('30 Days')}</div>
      <button onClick={() => setLocale('de')}>de</button>
      <button onClick={() => setLocale('en')}>en</button>
    </>
  );
}

describe('LaravelReactI18nProvider with lazy-loaded files', () => {
  test('loads each locale once, on mount and when the locale changes', async () => {
    const loaded: string[] = [];
    const files = Object.fromEntries(
      Object.keys(clientFile).map((path) => [
        path,
        () => {
          loaded.push(basename(path));
          return clientFile[path];
        }
      ])
    );

    render(
      <LaravelReactI18nProvider locale="en" fallbackLocale="en" files={files}>
        <Probe />
      </LaravelReactI18nProvider>
    );

    await waitFor(() => expect(screen.getByTestId('output')).toHaveTextContent('30 Days'));
    expect(loaded).toEqual(['en.json', 'php_en.json']);

    fireEvent.click(screen.getByText('de'));
    await waitFor(() => expect(screen.getByTestId('output')).toHaveTextContent('30 Tage'));
    expect(loaded).toEqual(['en.json', 'php_en.json', 'de.json']);

    fireEvent.click(screen.getByText('en'));
    await waitFor(() => expect(screen.getByTestId('output')).toHaveTextContent('30 Days'));
    expect(loaded).toEqual(['en.json', 'php_en.json', 'de.json']);
  });
});
