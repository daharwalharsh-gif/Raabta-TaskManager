// HR Reporting: dekhne wale (hrReportViewEmails) sab dekh sakte hain par manage nahi.
process.env.RAABTA_TEST = '1';
const test = require('node:test');
const assert = require('node:assert');
const { _test: { isHrReportUser, isHrReportViewer } } = require('../server');

test('view-only list sees HR Reporting but cannot manage', () => {
  assert.strictEqual(isHrReportViewer('user', 'Nishant@RaabtaJewels.com', ''), true);
  assert.strictEqual(isHrReportUser('user', 'nishant@raabtajewels.com', ''), false);
  assert.strictEqual(isHrReportViewer('user', 'x@gmail.com', 'pc@raabtajewels.com'), true);
});
test('everyone else unchanged', () => {
  assert.strictEqual(isHrReportViewer('user', 'someone@raabtajewels.com', ''), false);
  assert.strictEqual(isHrReportViewer('admin', 'a@b.c', ''), true);
  assert.strictEqual(isHrReportUser('user', 'hr@raabtajewels.com', ''), true);
});
