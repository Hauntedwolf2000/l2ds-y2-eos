/* All words and questions live here.
 * Source: "BOS & EOS YOL 2" > tab "L2DS YOL2", EoS rows only (18 questions, 6 ILMs: L2DS06 to L2DS11).
 * Every question keeps the wording, the options and the correct answer of its sheet row.
 * Only the way the child answers changes (a different interaction type for variety).
 * hint / why / the friends' lines were written for this activity; they are not in the sheet. */
(function () {
  var GUIDE = {
    mcq:      { tag: 'Choose', show: 'Tap ONE answer.', say: 'Tap one answer.' },
    mrq:      { tag: 'Pick two', show: 'Tap TWO answers.', say: 'Tap two answers.' },
    dnd:      { tag: 'Drag', show: 'Drag your answer into the box. You can also tap it.', say: 'Drag your answer into the box.' },
    match:    { tag: 'Match', show: 'Drag each card to its partner. You can also tap a card, then tap a spot.', say: 'Drag each card to its partner.' },
    sequence: { tag: 'Order', show: 'Drag the cards into the right order. You can also tap them in order.', say: 'Drag the cards into the right order.' },
    cat:      { tag: 'Sort', show: 'Drag each card into the right box. You can also tap a card, then tap a box.', say: 'Drag each card into the right box.' },
    bin:      { tag: 'Collect', show: 'Drag the right cards into the box. You can also tap a card.', say: 'Drag the right cards into the box.' },
    dropdown: { tag: 'Menu', show: 'Open each menu and choose the best answer.', say: 'Open each menu and choose the best answer.' },
    carousel: { tag: 'Browse', show: 'Use the arrows to look at each choice, then press Choose this one.', say: 'Use the arrows to look at each choice, then choose one.' },
    venn:     { tag: 'Picture', show: 'Tap a part of the picture to read it, then tap the one that fits.', say: 'Tap the part of the picture that fits.' },
    toggle:   { tag: 'True or false', show: 'Choose True or False for every line.', say: 'Choose true or false for every line.' },
    tiles:    { tag: 'Pick a card', show: 'Tap the big card that fits best.', say: 'Tap the big card that fits best.' },
    rows:     { tag: 'Tap rows', show: 'Tap every row that fits. Tap again to undo.', say: 'Tap every row that fits.' },
    swipe:    { tag: 'Swipe', show: 'Swipe the card left or right, or press a button.', say: 'Swipe each card left or right.' },
    slider:   { tag: 'Slide', show: 'Slide the dial to a stop, or tap a label.', say: 'Slide the dial to the best stop.' },
    sortspot: { tag: 'Sort and spot', show: 'Press Sort, then tap the mark that comes first.', say: 'Press sort, then tap the mark that comes first.' },
    stepper:  { tag: 'Dial it', show: 'Press plus or minus to set each number.', say: 'Press plus or minus to set each number.' },
    panels:   { tag: 'Compare', show: 'Look at both pictures and tap the better one.', say: 'Look at both pictures and tap the better one.' }
  };

  var C = window.CONTENT = {
  "guide": GUIDE,
  "id": "L2DS_Y2_EOS",
  "title": "Spreadsheet Data Lab",
  "xpFirst": 10,
  "xpSecond": 5,
  "ui": {
    "welcome": "Welcome, Data Explorers",
    "pill": "The Data Explorers",
    "top": "Superb data explorer!"
  },
  "opening": [
    "Hi, I’m Tessa! There are 18 questions about Excel and data analysis. Read each one carefully and pick the most accurate answer. Let’s begin!"
  ],
  "finale": [
    "Well done, Data Explorers! You have reached the end of your Excel and data analysis journey. Keep practising and keep turning data into meaningful results."
  ],
  "milestones": [
    {
      "ilm": "L2DS06",
      "name": "Sheet Skills",
      "zone": "Spreadsheet Studio",
      "badge": "Sheet Skills Badge",
      "friend": {
        "name": "Cellie",
        "kind": "spreadsheet robot",
        "img": "c1"
      },
      "intro": "Hi, I’m Cellie! Let’s handle and prepare data.",
      "fact": "",
      "outro": "Milestone complete! Here is your Sheet Skills badge.",
      "q": [
        {
          "type": "mcq",
          "ask": "What does the SUM function do in Excel?",
          "options": [
            "Adds numbers in selected cells",
            "Counts entries in selected cells",
            "Calculates the average of selected numbers"
          ],
          "a": 0,
          "hint": "Think about the word sum. What do you do with numbers to get a sum?",
          "why": "SUM adds up the numbers in the cells you select."
        },
        {
          "type": "tiles",
          "ask": "Which Excel formula finds how many numeric entries are present in cells B2 to B15?",
          "options": [
            "=AVERAGE(B2:B15)",
            "=SUM(B2:B15)",
            "=COUNT(B2:B15)"
          ],
          "icons": [
            "🔷",
            "🔶",
            "🟢"
          ],
          "a": 2,
          "hint": "You want a number of entries, not a total or an average.",
          "why": "COUNT tells you how many cells hold numbers."
        },
        {
          "type": "dnd",
          "ask": "A dataset contains misclassified entries. After filtering by category, what issue may still persist?",
          "pre": "The best answer is",
          "post": ".",
          "items": [
            "Inconsistent category label",
            "Hidden errors in the results",
            "Incorrect data labels"
          ],
          "a": 1,
          "hint": "A filter only hides rows. Does it fix a wrong entry?",
          "why": "Filtering does not correct wrong entries, so hidden errors stay in the results."
        }
      ]
    },
    {
      "ilm": "L2DS07",
      "name": "Mean, Median, Mode",
      "zone": "Average Arcade",
      "badge": "Insights Badge",
      "friend": {
        "name": "Modey",
        "kind": "arcade robot",
        "img": "c2"
      },
      "intro": "Hi, I’m Modey! Let’s find insights in the data.",
      "fact": "",
      "outro": "Milestone complete! Here is your Insights badge.",
      "q": [
        {
          "type": "carousel",
          "ask": "What does mode represent in customer satisfaction scores?",
          "options": [
            "Rating occurring most frequently",
            "Rating closest to overall average value",
            "Rating positioned at center of data"
          ],
          "a": 0,
          "hint": "Mode sounds like “most”. Which rating shows up most?",
          "why": "The mode is the value that occurs most often."
        },
        {
          "type": "toggle",
          "ask": "A dataset shows more than one value appearing most often. What does this suggest about its distribution? Is each answer true or false?",
          "statements": [
            "Data follows a uniform pattern",
            "Data shows multiple peaks",
            "Data has a single central peak"
          ],
          "a": [
            0,
            1,
            0
          ],
          "hint": "Each value that appears most often makes a high point on a graph.",
          "why": "Two or more most-common values make multiple peaks."
        },
        {
          "type": "swipe",
          "ask": "Why might average income misrepresent a population with a few very high earners? Swipe each answer: is it correct?",
          "zones": [
            "Correct",
            "Not correct"
          ],
          "items": [
            "Extreme values distort the mean",
            "Distribution shows error",
            "It shows all income values equally"
          ],
          "a": [
            0,
            1,
            1
          ],
          "hint": "One very large number pulls an average a long way.",
          "why": "Extreme values shift the mean, so it no longer looks typical."
        }
      ]
    },
    {
      "ilm": "L2DS08",
      "name": "Data Viz",
      "zone": "Graph Gallery",
      "badge": "Viz Badge",
      "friend": {
        "name": "Plotty",
        "kind": "graph robot",
        "img": "c3"
      },
      "intro": "Hi, I’m Plotty! Let’s draw and read scatter plots.",
      "fact": "",
      "outro": "Milestone complete! Here is your Viz badge.",
      "q": [
        {
          "type": "bin",
          "ask": "How does a trendline help in a scatter plot? Drag the correct answer into the box.",
          "zone": "Right answer",
          "items": [
            "It groups data into categories for easier organisation",
            "It displays exact data points required for analysis",
            "It shows the general direction of the data"
          ],
          "a": [
            2
          ],
          "hint": "Picture a line drawn through a cloud of dots.",
          "why": "A trendline shows which way the points are heading overall."
        },
        {
          "type": "cat",
          "ask": "A student uses a scatter plot to analyse marks from different tests. What insight can this method provide? Sort each answer.",
          "zones": [
            "Right answer",
            "Wrong answer"
          ],
          "items": [
            "Identifying performance patterns",
            "Calculating the exact mean of all marks",
            "Correcting errors in the marks dataset"
          ],
          "a": [
            0,
            1,
            1
          ],
          "hint": "A scatter plot is for spotting how points are spread.",
          "why": "Scatter plots reveal patterns between values, such as performance patterns."
        },
        {
          "type": "tiles",
          "ask": "A student wants to quickly identify high and low values in a dataset. Which action would best help reveal these patterns?",
          "options": [
            "By applying colour scales to values",
            "By changing the font styles of the text",
            "By removing entries from the dataset"
          ],
          "icons": [
            "🎨",
            "🔤",
            "🗑️"
          ],
          "a": 0,
          "hint": "Which choice makes big and small numbers look different at a glance?",
          "why": "Colour scales shade cells by size, so high and low values stand out."
        }
      ]
    },
    {
      "ilm": "L2DS09",
      "name": "Trends and Forecasts",
      "zone": "Time Tower",
      "badge": "Forecast Badge",
      "friend": {
        "name": "Tempo",
        "kind": "clock robot",
        "img": "c4"
      },
      "intro": "Hi, I’m Tempo! Let’s follow data through time.",
      "fact": "",
      "outro": "Milestone complete! Here is your Forecast badge.",
      "q": [
        {
          "type": "dnd",
          "ask": "What is the main purpose of time-series forecasting in data analysis?",
          "pre": "The best answer is",
          "post": ".",
          "items": [
            "Organising data into labelled categories",
            "Removing incorrect values from datasets",
            "Predicting future values using past data trends"
          ],
          "a": 2,
          "hint": "Forecast means to look ahead. What do you look at to do that?",
          "why": "Time-series forecasting uses past trends to predict future values."
        },
        {
          "type": "carousel",
          "ask": "A student records exercise time for weekdays and weekends. How should the data be organised for clearer analysis?",
          "options": [
            "Keep weekday and weekend data in a single list",
            "Group weekday and weekend data separately",
            "Combine weekday and weekend data"
          ],
          "a": 1,
          "hint": "Two kinds of days can behave differently. How do you compare them?",
          "why": "Grouping them separately lets you compare the two patterns clearly."
        },
        {
          "type": "toggle",
          "ask": "A shop owner analyses monthly sales data to improve planning. Which action best reveals useful trends? Is each answer true or false?",
          "statements": [
            "Identifying repeating sales patterns",
            "Using average sales to plan future stock",
            "Using last month’s sales trends alone"
          ],
          "a": [
            1,
            0,
            0
          ],
          "hint": "Does one month or one average show what repeats?",
          "why": "Repeating patterns over time reveal trends you can plan with."
        }
      ]
    },
    {
      "ilm": "L2DS10",
      "name": "Macro Magic",
      "zone": "Automation Lab",
      "badge": "Macro Badge",
      "friend": {
        "name": "Macro",
        "kind": "recorder robot",
        "img": "c5"
      },
      "intro": "Hi, I’m Macro! Let’s automate boring tasks.",
      "fact": "",
      "outro": "Milestone complete! Here is your Macro badge.",
      "q": [
        {
          "type": "swipe",
          "ask": "What is stored when a macro is recorded in a spreadsheet? Swipe each answer: is it correct?",
          "zones": [
            "Correct",
            "Not correct"
          ],
          "items": [
            "Sequence of actions performed on the sheet",
            "Instructions applied to selected data",
            "Steps that produce calculated results"
          ],
          "a": [
            0,
            1,
            1
          ],
          "hint": "A recorder remembers what you do, one action after another.",
          "why": "A macro stores the sequence of actions you performed."
        },
        {
          "type": "bin",
          "ask": "A factory manager wants to check product weights before packaging using Excel. How can macros help? Drag the correct answer into the box.",
          "zone": "Right answer",
          "items": [
            "Automate the entire weight-checking process",
            "Record steps on how to enter product weights",
            "Apply formula to automate weight calculation"
          ],
          "a": [
            0
          ],
          "hint": "Think about doing the same check again and again by hand.",
          "why": "A macro can run the whole weight-checking process for you."
        },
        {
          "type": "mcq",
          "ask": "A retailer uses a macro for repeated sales analysis on historical data. Which approach improves reliability?",
          "options": [
            "Standardising steps using macros",
            "Using macros for the data display",
            "Applying macros partially on data"
          ],
          "a": 0,
          "hint": "Which option makes every run happen the same way?",
          "why": "Standardised steps give the same result every time, so it is reliable."
        }
      ]
    },
    {
      "ilm": "L2DS11",
      "name": "VBA Power",
      "zone": "Code Corner",
      "badge": "VBA Badge",
      "friend": {
        "name": "Visby",
        "kind": "coder robot",
        "img": "c1"
      },
      "intro": "Hi, I’m Visby! Let’s write smart VBA rules.",
      "fact": "",
      "outro": "Milestone complete! Here is your VBA badge.",
      "q": [
        {
          "type": "tiles",
          "ask": "Why would you use VBA instead of standard Excel functions?",
          "options": [
            "To automate repetitive tasks",
            "To perform complex tasks",
            "To apply formulas to multiple cells"
          ],
          "icons": [
            "🔷",
            "🔶",
            "🟢"
          ],
          "a": 1,
          "hint": "Functions already do simple jobs. What can VBA do that they cannot?",
          "why": "VBA is used when a job is more complex than standard functions can handle."
        },
        {
          "type": "dnd",
          "ask": "A cookie fails quality check if it weighs under 50g. How can VBA sort such data?",
          "pre": "The best answer is",
          "post": ".",
          "items": [
            "Use a MsgBox to flag cookies under 50g",
            "Use a For loop to check each cookie’s weight",
            "Use If-Else to separate underweight cookies"
          ],
          "a": 2,
          "hint": "You need a yes-or-no decision for each cookie.",
          "why": "If-Else makes a decision, so it can separate the underweight cookies."
        },
        {
          "type": "carousel",
          "ask": "A finance analyst must flag overdue invoices, apply discounts, and summarise alerts. Why use VBA over conditional formatting?",
          "options": [
            "VBA can format cells dynamically",
            "VBA can handle multi-step logic",
            "VBA works on limited datasets"
          ],
          "a": 1,
          "hint": "Count the jobs the analyst must do. Is it only formatting?",
          "why": "Several steps in a row need logic, which VBA can handle."
        }
      ]
    }
  ]
};

  /* every sentence that has a recorded voice (used by the clip maker) */
  var clips = {}, n = 0;
  C.opening.forEach(function (t, i) { clips['open' + (i + 1)] = t; });
  C.finale.forEach(function (t, i) { clips['fin' + (i + 1)] = t; });
  C.milestones.forEach(function (m, mi) {
    clips['intro' + (mi + 1)] = m.intro + (m.fact ? ' Did you know? ' + m.fact : '');
    clips['outro' + (mi + 1)] = m.outro;
    m.q.forEach(function (q) { n++; clips['q' + n] = q.ask + ' ' + GUIDE[q.type].say; });
  });
  C.clips = clips;
})();
