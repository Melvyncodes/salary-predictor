Salary notebook
===============
Use this small estimator to learn how matching similar examples can produce a prediction. All twelve annual USD salaries are invented teaching data. They give no evidence about hiring markets or pay fairness.

Read index.html, model.mjs and app.mjs first. HTML defines the role menu and numeric input. CSS in style.css controls spacing and text. JavaScript runs both the prediction and the display in the browser. The samples object in model.mjs holds six pairs of years and salary for each of two roles. These examples ship with the code. The app stores no user entries.

Follow one estimate
1. In index.html choose Analyst, enter 4 years and press Estimate salary. The form checks that the input is between 0 and 12 years in tenths.
2. The submit handler in app.mjs reads the role and the numeric value. predict in model.mjs checks its arguments, copies the Analyst examples and ranks them by distance from 4 years. Distance here means the absolute difference between two numbers. At equal distances, the lower experience level comes first.
3. The three nearest examples are 4 years at $62,000, 2 at $51,000 and 6 at $74,000. predict sorts their salaries and returns the middle value, called the median. It also returns the three comparison rows.
4. app.mjs formats the estimate as annual USD and lists each comparison. Changing the inputs and submitting again replaces the previous result.

Rebuild and check
1. In an empty folder, create model.mjs with the samples object. Count six rows per role. Each row needs a numeric year and salary.
2. Add predict and model.test.mjs. Run node --test model.test.mjs. Expect four passing tests for the median and comparisons, role and endpoint behavior, fractional inputs and ties, and invalid input.
3. Add index.html with a role menu, number field, submit button, status paragraph and comparison list. Add app.mjs as a module script and connect the submit handler. Add style.css. Run python -m http.server 8000 --bind 127.0.0.1 in the project folder and visit http://127.0.0.1:8000/. The Analyst example above should show $62,000 and three comparisons.
4. Place .nojekyll beside index.html. Keep all asset paths relative so a deployment under a repository name can find them.

Troubleshooting and practice
A blank field or a value outside 0 to 12 prevents submission. If the page loads without a working button, check that it was opened over HTTP and that the module files are beside the HTML file. Similar inputs can have exactly the same estimate because the same three neighbors still win. At 0 years the median may exceed the salary in the zero-year example.
Switch to Engineer and enter 4. Expect $79,000. As a practice change, raise the four-year Engineer example to $80,000, rerun the page, and expect $80,000. The existing tests do not assert that particular estimate. Add an assertion to keep your practice result covered.

How I might explain it
"I studied a model that predicts from nearby examples. I can show which three fictional salaries produced its answer and explain why that answer cannot establish a market rate."

