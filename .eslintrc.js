module.exports = {
  root: true,
  extends: '@react-native',
  overrides: [
    {
      // Test files only
      files: ['**/__tests__/**/*.[jt]s?(x)', '**/?(*.)+(spec|test).[jt]s?(x)'],
      extends: ['plugin:testing-library/react'],
      rules: {
        // React Native Testing Library 14 returns promises for both event APIs.
        'testing-library/no-await-sync-events': 'off',
        'testing-library/await-async-events': [
          'error',
          { eventModule: ['fireEvent', 'userEvent'] },
        ],
      },
    },
  ],
};
