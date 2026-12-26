/** @jest-environment node */
import generateFile from '../generate-file';

const mockSaved = [];

// The real library, except that a document is kept in memory instead of downloaded
jest.mock('jspdf', () => {
  const { jsPDF } = jest.requireActual('jspdf');
  return {
    jsPDF: function (...args) {
      const doc = new jsPDF(...args);
      doc.save = (filename) => mockSaved.push({ filename, content: doc.output() });
      return doc;
    },
  };
});

describe('generateFile with a PDF', () => {
  beforeEach(() => mockSaved.splice(0));

  it.each([
    ['a string', 'Hello PDF', ['Hello PDF']],
    [
      'an array of objects',
      [
        { name: 'Ada', city: 'London' },
        { name: 'Linus', city: 'Helsinki' },
      ],
      ['name', 'city', 'Ada', 'London', 'Linus', 'Helsinki'],
    ],
    ['a single object', { name: 'Ada' }, ['name', 'Ada']],
    ['an empty array', [], []],
  ])('saves %s', async (_, data, texts) => {
    await generateFile('report.pdf', data, 'pdf');

    expect(mockSaved).toHaveLength(1);
    expect(mockSaved[0].filename).toBe('report.pdf');
    texts.forEach((text) => expect(mockSaved[0].content).toContain(`(${text})`));
  });
});
