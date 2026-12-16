// Fixed verse types. Add a new type by adding one line here.
export const TYPES: Record<string, { hi: string; plural: string }> = {
  chaupai: { hi: 'चौपाई', plural: 'चौपाइयाँ' },
  doha: { hi: 'दोहा', plural: 'दोहे' },
  chhand: { hi: 'छंद', plural: 'छंद' },
  shloka: { hi: 'श्लोक', plural: 'श्लोक' },
  stotra: { hi: 'स्तोत्र', plural: 'स्तोत्र' },
  santvani: { hi: 'संत वाणी', plural: 'संत वाणी' },
};

// The seven kands of the Ramcharitmanas, in order.
export const KANDS: Record<string, { hi: string; order: number }> = {
  bal: { hi: 'बालकाण्ड', order: 1 },
  ayodhya: { hi: 'अयोध्याकाण्ड', order: 2 },
  aranya: { hi: 'अरण्यकाण्ड', order: 3 },
  kishkindha: { hi: 'किष्किन्धाकाण्ड', order: 4 },
  sundar: { hi: 'सुन्दरकाण्ड', order: 5 },
  lanka: { hi: 'लंकाकाण्ड', order: 6 },
  uttar: { hi: 'उत्तरकाण्ड', order: 7 },
};

// Tags are written in Hindi in the verse files; URLs use them as-is.
export const slug = (s: string) => encodeURIComponent(s.trim().replace(/\s+/g, '-'));

// Convert Western digits in a location to Devanagari numerals.
export const deva = (s: string) => s.replace(/\d/g, (d) => '०१२३४५६७८९'[+d]);
