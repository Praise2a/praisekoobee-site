/* Training content, part 2: Level 3 (Andon and stop-the-line) and Level 4 (simulator). */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content, SAFE = JD.SAFE;
  var p = B.p, h = B.h, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, formula = B.formula, sim = B.sim;

  C.levels[3] = {
    title: 'Andon, Stop-the-Line Systems and Response Management', color: '#6BA7D6',
    intro: 'How a problem is made visible, who responds, when the line stops and when it does not, and how to measure the system without punishing people for reporting.',
    objectives: ['Explain what Andon is for and how it supports Jidoka.', 'Name Andon components and choose between them.', 'Interpret signals, knowing that meanings are set by each site.', 'Decide when stopping is justified and when assistance alone is enough.', 'Follow the twelve-step response sequence and say what each step is for.', 'Break a response into its time segments and find the delays.', 'Read Andon metrics without discouraging legitimate reports.'],
    lessons: [
      { id: '3.1', title: 'What is Andon?', blocks: [
        p('Andon means a visible signal that shows the state of a process and calls for help when something is abnormal. Toyota describes the andon as a problem display board that lights up when equipment stops, so workers know about the abnormality and only need to respond when there is a problem (Toyota Motor Corporation, <a href="https://global.toyota/en/company/vision-and-philosophy/production-system/" rel="noopener">Toyota Production System</a>).'),
        h('What it does'),
        ul(['<strong>Visual management.</strong> The state of the line is visible to anyone who walks past.', '<strong>Operator assistance requests.</strong> The person at the station can call help without leaving their work.', '<strong>Abnormality communication.</strong> The signal says where and, often, what kind.', '<strong>Escalation.</strong> If nobody responds in the expected time, the call goes up.', '<strong>Response accountability.</strong> A named role answers, and the response is timed and recorded.']),
        p('Andon alone does not stop a line or fix anything. It is the communication link between detection (someone or something notices) and response (someone arrives and acts). A line with strong detection and no Andon relies on word of mouth to bring help.'),
        fig('line', 'A line with Andon lights above each station. Station 3 has called for help.', { names: ['Prep', 'Process', 'Assembly', 'Inspect', 'Finish', 'Pack'], flag: 2, lights: ['#5FB37C', '#5FB37C', '#E3B341', '#5FB37C', '#5FB37C', '#5FB37C'] }),
        check('What is the main job of Andon in a Jidoka system?', 'Making an abnormality visible and bringing a response to it quickly.', ['Stopping every machine automatically.', 'Measuring operators\' speed.', 'Replacing the need for standardized work.'], 'Andon links detection to response. Stopping is a separate decision, and measuring speed is not its purpose.')
      ] },
      { id: '3.2', title: 'Andon system components', blocks: [
        table(['Component', 'What it does', 'Notes'], [['Andon lights (stack lights)', 'Show station or machine state by colour', 'Visible from a distance; limited information'], ['Andon boards', 'Show which station is calling and sometimes the status', 'Place where team leaders and supervisors see them'], ['Pull cord', 'Operator pulls to call', 'Cheap, reachable along the line; can be pulled by accident'], ['Push button', 'Same, at a fixed point', 'Easy to add; fixed position'], ['Digital Andon', 'Software that records calls, response and cause codes', 'Gives timing data; depends on network, devices and discipline'], ['Operator alerts', 'Sound or light at the station when a response is coming or overdue', 'Confirms to the operator that the call was received'], ['Supervisor notifications', 'Message to team leader, maintenance, quality', 'Define who gets which kind'], ['Escalation system', 'Moves the call up if not answered in time', 'Time limits should be set by risk, not guessed']]),
        h('Choosing'),
        ul(['Keep it simple. A pull cord and a light show a problem fast and are easy to explain.', 'Add digital capture when you need response data, multiple sites or integration with other systems.', 'Test the whole chain. A signal that nobody can see, hear or receive is not a signal.']),
        check('Why might a plant add digital Andon to an existing cord and light system?', 'To record when calls start, who responds and the cause, so response can be measured and analysed.', ['Because lights stop working.', 'To remove the operator from the process.', 'Because digital systems prevent defects by themselves.'], 'Digital capture provides time-stamped data for response time and cause analysis. It does not prevent defects on its own.')
      ] },
      { id: '3.3', title: 'Andon signal interpretation', blocks: [
        p('Colour conventions are common but are not universal. The meaning of a light is whatever the facility has defined, trained and posted. The colours here are an example.'),
        fig('andon', ''),
        table(['Signal', 'Example meaning', 'Typical expected response'], [['Green', 'Normal operation', 'None'], ['Yellow', 'Assistance requested. The line may still be running', 'Team leader to the station within the defined time'], ['Red', 'Production stopped or a critical abnormality', 'Immediate response, supervisor informed'], ['Flashing or two colours', 'Site-defined (for example, waiting for material or quality hold)', 'As defined in the standard']]),
        note('Never copy another site\'s colour meanings onto yours without defining and training them. Two people reading the same light differently is worse than having no light.'),
        act(5)
      ] },
      { id: '3.4', title: 'Stop-the-line principles', blocks: [
        p('Stopping the line is a decision, and a good one protects the customer and the people. It also costs output, so it should be proportionate.'),
        h('Why stopping can protect quality'),
        ul(['Every unit made during an unchecked abnormality is a suspect unit.', 'A short, early stop limits containment scope and keeps the evidence fresh.', 'Teaching the process to stop builds the habit of fixing causes.']),
        h('When an abnormality needs intervention'),
        table(['Situation', 'Reasonable response'], [['Condition affects every unit made (missing part, wrong material, parameter out of range)', 'Stop, contain, correct'], ['Condition is intermittent or minor and does not yet affect product', 'Call assistance, keep running, assess quickly'], ['Alarm that is known to be spurious and has a documented check', 'Verify using the standard check, then continue'], ['Any hazard to people', 'Safe the area and follow the safety procedure first']]),
        h('Roles'),
        ul(['<strong>Operator authority.</strong> The person at the station may call for help and, for defined conditions, stop.', '<strong>Supervisor / team leader response.</strong> Arrives, assesses, decides on stop and containment, calls maintenance or quality as needed.', '<strong>Containment.</strong> Suspect units are found, identified and kept apart.', '<strong>Escalation.</strong> Larger or longer events go up to management.', '<strong>Controlled restart.</strong> The line runs again only after the condition is corrected and checked.']),
        note('Not every Andon activation leads to an immediate line stop. A call for help may be resolved in seconds with the line running. What matters is that the rules are defined, understood and followed, and that stopping is available when needed.'),
        note(SAFE),
        check('An operator pulls the cord for a label that looks slightly crooked on one unit, and the previous 20 units are fine. Which response is most reasonable?', 'Call assistance, check recent units and decide quickly whether a stop is needed.', ['Always stop the line for every cord pull.', 'Ignore it because only one unit was affected.', 'Wait until the end of the shift and report it.'], 'The evidence suggests a possible isolated event. A quick assessment decides whether the cause is ongoing. Ignoring it risks escape; stopping blindly for every pull wastes output.')
      ] },
      { id: '3.5', title: 'The abnormality response process', blocks: [
        p('This is a practical sequence for teaching. Use it to discuss what should happen. Your own procedure is the authority for your plant.'),
        note(SAFE),
        ol(['<strong>Detect the abnormality.</strong> By person, sensor or inspection.', '<strong>Signal for assistance.</strong> Andon call, with the station and the type if possible.', '<strong>Assess the condition.</strong> A trained responder checks whether it is real and what it affects.', '<strong>Stop or isolate the process when required.</strong> Stop what must be stopped, no more.', '<strong>Protect personnel.</strong> Safe state, lockout where needed, per site rules.', '<strong>Contain affected material.</strong> Identify the units made since the last known good point, hold and inspect them.', '<strong>Identify the immediate cause.</strong> What is different from standard right now?', '<strong>Apply authorised corrective action.</strong> Only by those authorised to do it.', '<strong>Verify safe and conforming operation.</strong> First-piece check against standard.', '<strong>Restart only under approved procedures.</strong> By the authorised role, after checks.', '<strong>Document the event.</strong> Time, station, cause code, units contained, actions.', '<strong>Investigate recurrence prevention.</strong> Root-cause analysis and a countermeasure, with verification later.']),
        h('Detection, containment and correction are three different things'),
        table(['Term', 'Question it answers', 'Example'], [['Detection', 'Do we know something is wrong?', 'A sensor flags a missing clip'], ['Containment', 'Where could the bad units be?', 'Quarantine units from the last 30 minutes'], ['Correction', 'What do we do right now?', 'Reload the clip feeder'], ['Corrective action', 'How do we stop it recurring?', 'Add a clip-present sensor to the cycle'], ['Preventive action', 'Where else could this happen?', 'Check all stations using the same feeder']]),
        h('Choosing the containment scope'),
        p('A scope that is too narrow lets defective units escape. One that is too wide wastes time inspecting good units. The sensible answer depends on how long the problem could have been present, which is why detection time matters. The simulator in Level 4 lets you see both errors.'),
        widget('risk'),
        act(6)
      ] },
      { id: '3.6', title: 'Response time and escalation', blocks: [
        p('A response has several time segments. Each can hide delay, and each is addressed in a different way.'),
        fig('timeline', 'One illustrative response. The numbers are examples, not targets.', { seg: [['Detection', 2], ['Notification', 1], ['Response', 4], ['Containment', 6], ['Fix', 10], ['Restart check', 3]], title: 'Illustrative response timeline' }),
        table(['Segment', 'From', 'To', 'What shortens it'], [['Detection time', 'Abnormality starts', 'Someone or something notices', 'Detection at the source, better sensors, clearer standards'], ['Notification time', 'Noticed', 'Signal sent and received', 'Easy-to-reach Andon, confidence to call'], ['Response time', 'Signal received', 'Responder at the station', 'Clear roles, responders close to the line, escalation timers'], ['Containment time', 'Responder arrives', 'Suspect units identified and held', 'Traceability, rehearsed procedure'], ['Recovery time', 'Containment', 'Line running to standard', 'Spares, standard fixes, skilled responders, a clear restart check']]),
        h('Escalation delays'),
        p('If the first responder is busy or does not know the answer, the call should go to the next level on a timer. Typical levels: team leader, supervisor, maintenance or quality, manager. Set the timers according to risk. A safety abnormality has a short timer. A cosmetic one has a long one. Review the timers with the people who answer the calls, not just the people who set them.'),
        widget('response'),
        check('Which shortens detection time most?', 'Moving detection to the station where the defect is made.', ['Adding a final inspector.', 'Training supervisors to respond faster.', 'Printing a weekly quality report.'], 'Detection time runs from when the abnormality starts to when it is noticed, so the closer the detector is to the cause, the shorter it is. The other options act on later segments.')
      ] },
      { id: '3.7', title: 'Andon performance metrics', blocks: [
        p('Measure the system to improve it, but be careful how the numbers are used. Metrics that punish stops will end the stops, and the defects will stay.'),
        table(['Metric', 'Definition', 'Read it with'], [['Andon activations', 'Number of calls in a period', 'Not as good or bad on its own. A rising count can mean better reporting'], ['Response time', 'Signal to responder at the station (state the end point)', 'The slowest events, not only the mean'], ['Repeat abnormalities', 'Events with a cause already closed within a stated period / all events', 'A fixed rule for "same cause"'], ['Defect escape rate', 'Defective units past the boundary / (past boundary + caught)', 'The boundary: customer, shipping, next process'], ['Containment effectiveness', 'Defective found in scope / (found + escaped from same event)', 'Scope size and hit rate'], ['First-pass yield', 'Units that pass every step first time / units entering', 'Rework counts against it'], ['Downtime due to abnormalities', 'Minutes stopped for abnormal conditions', 'Split into quality, equipment, false alarms'], ['Corrective action closure', 'Actions closed on time and verified effective / actions due', 'Effective, not just completed']]),
        widget('fpy'),
        widget('escape'),
        widget('containment'),
        widget('repeat'),
        h('How to read them without discouraging reporting'),
        ul(['Never rank operators or teams on number of activations.', 'Track the time to respond and the share of calls that led to a real finding, not the count of calls.', 'Review stops that did not lead to a finding as a learning topic (a trigger that is too sensitive, a standard that is unclear), not as errors by the caller.', 'Celebrate the catches that prevented escapes. Use the cost of what was avoided.', 'Look at trends in repeat abnormalities. Falling repeats mean the investigation step is working.']),
        check('Andon activations double after a new standard is introduced and defects reaching the customer fall by half. How should this be read?', 'Probably better detection: more problems are being raised early and fewer are escaping.', ['The new standard has failed because activations doubled.', 'Operators are calling too often and should be coached.', 'Activations should always be minimised.'], 'The count alone is not the goal. The fall in escapes is the evidence. Check false-alarm share and response, but do not discourage reporting.')
      ] },
      { id: '3.8', title: 'Andon response simulation', blocks: [
        p('Here is a short scenario series. For each event, decide whether to request assistance, whether containment is required, whether to stop, who to notify and what to verify before restart. You get feedback on each choice. The full simulator in Level 4 applies the same decisions to a running line.'),
        act(7)
      ] }
    ]
  };

  C.levels[4] = {
    title: 'The Interactive Jidoka Manufacturing Simulator', color: '#E5604D',
    intro: 'A six-station line you can run with and without Jidoka controls, on the same seed, and see what changes and what it costs.',
    objectives: ['Run the line with and without simulated Jidoka controls and explain the difference using the metrics.', 'Respond to simulated abnormalities with stop, containment, correction and restart decisions, and see the consequences.', 'Show the trade-off between detection sensitivity, false alarms, stops and quality.', 'Reproduce a result with a seed and compare configurations fairly.', 'State the simulator\'s assumptions and limits.'],
    lessons: [
      { id: '4.1', title: 'The Jidoka simulator', blocks: [
        p('The simulator runs a paced six-station line for one shift. Abnormalities begin at random from a seed, are hidden until detected, and affect the units made while they are active. You choose how they are detected and what to do when an alarm sounds. All numbers are simulated teaching data.'),
        sim({ id: 'main' }),
        note('The simulator is a teaching aid. It is not a substitute for engineering validation, a risk assessment or your site\'s safety procedures, and it does not model any real line. The rules it uses are printed under "Assumptions".')
      ] },
      { id: '4.2', title: 'Reading the results: experiments to run', blocks: [
        p('The simulator gives answers only if you ask it questions. Try these in order. Use the same seed for all of them so the abnormalities are the same each time. Then change the seed and see how much the picture varies.'),
        ol(['<strong>Compare with and without Jidoka.</strong> Run "Compare systems" on the default seed. Look at defects escaping, downtime and good units. The Jidoka run usually has far fewer escapes and some lost minutes. Does it also have more good units?', '<strong>Change the occurrence level.</strong> Raise it to 2 and then 3. Which system degrades faster, and why?', '<strong>Change sensitivity.</strong> Set 0.2 and then 1.0. Watch false alarms, stops and escapes. Where is the best balance for this line?', '<strong>Change the detection methods.</strong> Try only operator checks, then add sensors. Which abnormalities are still missed?', '<strong>Change the response policy.</strong> Try "ignore alarms", then "assist and assess", then "stop". Which is best when the alarm is real? When it is false?', '<strong>Change the containment look-back.</strong> Set 0, 15, 60 and 120 minutes. Compare escaped defective units with units inspected.', '<strong>Change the fix.</strong> Compare quick correction with corrective action over a long shift. What happens to repeats?', '<strong>Restart without checking.</strong> Choose immediate restart and look at restart failures.']),
        h('What to conclude, and what not to'),
        ul(['A Jidoka stop can reduce short-term output while it improves good output after quality. Depending on the settings, the two can go either way. The simulator does not promise one.', 'No setting removes all defects.', 'Differences between two runs on one seed are one sample. Repeat on several seeds before generalising.', 'Results depend on the assumptions. Change them, and the answer changes.']),
        act(9),
        act(11)
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
