# Catalog 1-348 exactly as in Praise's brief. Categories 1-248 follow the brief's sections; 249-348 assigned by Claude (listed in CAT_249).
CATS=[
(1,"Workplace Organization and Visual Management"),
(2,"Waste Identification and Process Analysis"),
(3,"Production Flow and Line Optimization"),
(4,"Pull Systems and Inventory Management"),
(5,"Production Leveling and Scheduling"),
(6,"Standard Work and Work Measurement"),
(7,"Quality at the Source and Error Prevention"),
(8,"Equipment Reliability and Maintenance"),
(9,"Setup Reduction and Flexibility"),
(10,"Problem-Solving and Root Cause Analysis"),
(11,"Kaizen and Continuous Improvement"),
(12,"Lean Leadership and Daily Management"),
(13,"Lean Performance Measurement"),
(14,"Lean Supply Chain and Logistics"),
(15,"Advanced Lean Systems and Complementary Methods"),
(16,"Lean Production Systems and Business Operating Systems")]
RAW={
1:"5S|6S (5S + Safety)|Red Tagging|Shadow Boards|Visual Management|Visual Controls|Andon|Floor Marking|Color Coding|Visual Work Instructions|Production Status Boards|Hour-by-Hour Production Boards|Kamishibai Boards|Obeya Rooms|Visual KPI Dashboards",
2:"Eight Wastes (TIMWOODS)|Muda, Mura, Muri|Gemba Walks|Genchi Genbutsu|Value Stream Mapping (VSM)|Process Mapping|Spaghetti Diagrams|Swimlane Diagrams|Process Activity Mapping|Value-Added Analysis|Non-Value-Added Analysis|Process Cycle Efficiency|Process Observation|Work Sampling|Waste Walks",
3:"One-Piece Flow|Continuous Flow|Cellular Manufacturing|U-Shaped Production Cells|Line Balancing|Operator Balance Charts|Bottleneck Analysis|Theory of Constraints (TOC)|Drum-Buffer-Rope|Takt Time|Cycle Time Analysis|Production Capacity Analysis|Little's Law|Work-in-Process Control|FIFO Lanes|Yamazumi Charts|Workload Leveling|Production Flow Analysis",
4:"Kanban|Production Kanban|Withdrawal Kanban|Two-Bin Kanban|Electronic Kanban|Supermarket Pull Systems|Sequential Pull|CONWIP|Just-in-Time (JIT)|Inventory Replenishment Systems|Reorder Point Systems|Inventory ABC Analysis|Material Replenishment Loops|Milk Runs|Plan for Every Part (PFEP)",
5:"Heijunka|Heijunka Box|Production Pitch|Pacemaker Process|Mixed-Model Scheduling|Production Sequencing|Level Loading|EPEI (Every Part Every Interval)|Takt-Based Scheduling|Capacity Leveling|Production Smoothing",
6:"Standardized Work|Standard Operating Procedures (SOPs)|Standardized Work Combination Table|Standardized Work Chart|Production Capacity Sheet|Job Instruction Breakdown Sheet|Time Studies|Stopwatch Time Study|Work Element Analysis|Standard Work-in-Process|Work Sequence Analysis|Operator-Machine Charts|Multi-Activity Charts|Standard Time Calculation|Methods Engineering|TWI Job Instruction|TWI Job Methods|TWI Job Relations",
7:"Jidoka|Poka-Yoke|Built-in Quality|Quality at the Source|Andon Response Systems|Source Inspection|Successive Inspection|Self-Inspection|First-Pass Yield (FPY)|Defect Rate Analysis|Root Cause Analysis|Quality Check Sheets|Quality Control Circles|Process Control Plans|Error-Proofing Verification",
8:"Total Productive Maintenance (TPM)|Autonomous Maintenance|Planned Maintenance|Focused Improvement|Early Equipment Management|Overall Equipment Effectiveness (OEE)|Overall Operations Effectiveness (OOE)|Total Effective Equipment Performance (TEEP)|Six Big Losses|Breakdown Analysis|Mean Time Between Failures (MTBF)|Mean Time to Repair (MTTR)|Equipment Condition Monitoring|Predictive Maintenance|Maintenance Visual Management",
9:"Single-Minute Exchange of Die (SMED)|Internal Setup Analysis|External Setup Analysis|Setup Conversion|Quick Changeover|Changeover Observation Sheets|ECRS (Eliminate, Combine, Rearrange, Simplify)|Setup Standardization|Changeover Time Analysis|Flexible Manufacturing Cells",
10:"PDCA|PDSA|SDCA|A3 Problem-Solving|Toyota Eight-Step Problem-Solving|5 Whys|Fishbone Diagram|Ishikawa Diagram|Pareto Analysis|Is/Is Not Analysis|Cause-and-Effect Analysis|Affinity Diagram|5W1H|5W2H|Check Sheets|Run Charts|Scatter Diagrams|Histograms|Process Stratification|Countermeasure Matrix|Root Cause Verification",
11:"Kaizen|Daily Kaizen|Point Kaizen|Process Kaizen|Flow Kaizen|Kaizen Events|Kaizen Blitz|Jishuken|Toyota Kata|Improvement Kata|Coaching Kata|Hansei|Yokoten|Employee Suggestion Systems|Improvement Idea Boards|Kaizen Newspapers|Continuous Improvement Action Plans|Before-and-After Kaizen Reports|Kaizen Sustainability Audits",
12:"Leader Standard Work|Daily Management System|Tier Meetings|Daily Accountability|Hoshin Kanri|Strategy Deployment|Catchball|X-Matrix|Obeya Management|Gemba Coaching|Visual Performance Reviews|Escalation Management|SQCDME Performance Boards|RACI|Improvement Governance|Lean Maturity Assessment|Lean Leadership Development",
13:"Takt Time|Cycle Time|Lead Time|Throughput|Work-in-Process|Process Cycle Efficiency|OEE|OOE|TEEP|First-Pass Yield|Scrap Rate|Rework Rate|On-Time Delivery|Schedule Adherence|Capacity Utilization|Labor Productivity|Inventory Turnover|Changeover Time|Downtime|Cost of Poor Quality|Value-Added Ratio|Overall Labor Effectiveness (OLE)|SQCDME Metrics",
14:"Lean Logistics|Just-in-Time Delivery|Milk Runs|Cross-Docking|Supplier Kanban|Supplier Development|Point-of-Use Delivery|Material Presentation|Supermarket Replenishment|Inventory Reduction|Logistics Flow Mapping|Delivery Route Optimization|Supplier Performance Management|Material Handling Optimization",
15:"Lean Transformation|Toyota Production System|Toyota Way|Lean Product and Process Development|Set-Based Concurrent Engineering|A3 Management|Rapid Learning Cycles|Design for Flow|Lean Automation|Chaku-Chaku|Karakuri Kaizen|Right-Sized Equipment|Low-Cost Intelligent Automation|Flexible Manpower Systems|Multi-Skilled Operator Development|Digital Lean Management|Digital Value Stream Mapping|Discrete-Event Simulation|Process Mining|Lean Portfolio Management|Value Stream Management|Continuous Improvement Management Systems"}
EXTRA="""A-B Control|Automatic Line Stop|Basic Stability|Batch-and-Queue|Buffer Stock|Build-to-Order|Capital Linearity|Demand Amplification|Fixed-Position Stop System|Flow Production|Four Ms (4M)|Greenfield|Brownfield|Hanedashi|Isolated Islands|Labor Linearity|Monument Equipment|Multimachine Handling|Multiprocess Handling|Out-of-Cycle Work|Paced Withdrawal|Pack-Out Quantity|Process Village|Production Control|Production Preparation Process (3P)|Pull Production|Push Production|Shojinka|Tsurube System|Chaku-Chaku Line
Nemawashi|Sensei|True North|Lean Promotion Office|Group Leader|Team Leader|Lean Coaching|A3 Coaching|Gemba Management|Lean Leadership Behaviors|Respect for People|Continuous Improvement Culture|Organizational Learning|Policy Deployment|Strategic Alignment|Lean Transformation Roadmap|Management by Means|Daily Huddles|Reflection and Learning Cycles|Yokoten Deployment
Chief Engineer System|Shusa|Concept Paper|Concurrent Engineering|Concurrent and Continuous Flow|Cross-Functional Teams|Customer Gemba|Decision Flow|Knowledge Reuse|Lean Product Development|Rapid Prototyping|Set-Based Design|Study Phase (Kentou)|Target Costing|Trade-Off Curves|Towering Technical Competencies|Quality Function Deployment (QFD)|Design-In Quality|Resident Engineer|Lean Product Launch
ABC Production Analysis|Fill-Up System|Finished Goods Inventory|Information Flow|Material Flow|Point-of-Use Storage|Product Family|Product Family Matrix|Production Analysis Board|Raw Material Inventory|Safety Stock|Shipping Stock|Supermarket Inventory|Withdrawal Loop|Replenishment Lead Time|Inventory Turns|Service Level|Customer Takt|Pitch Board|Material Handling Route
Kaikaku|Lean Enterprise|Lean Consumption|Lean Provision|Lean Management Accounting|Lean Startup|Lean Thinking|Value Stream Improvement|Value Stream Manager|Perfection""".split("\n")
# primary category for 249-348, one per name, in order (assigned by Claude)
CAT_249=[3,7,15,3,4,5,15,14,7,3,10,15,15,15,3,15,3,6,6,6,5,4,3,5,15,4,4,6,4,15,
 12,12,12,12,12,12,12,12,12,12,12,11,11,12,12,15,12,12,11,11,
 15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,7,15,15,
 4,4,4,2,2,14,2,2,1,4,4,4,4,4,4,13,13,5,5,14,
 11,15,15,15,13,15,15,2,12,15]
def build():
    out=[]; n=0
    for c in range(1,16):
        for nm in RAW[c].split("|"):
            n+=1; out.append((n,c,nm))
    names=[x for line in EXTRA for x in line.split("|")]
    assert len(names)==100 and len(CAT_249)==100,(len(names),len(CAT_249))
    for nm,c in zip(names,CAT_249):
        n+=1; out.append((n,c,nm))
    assert n==348
    return out
if __name__=="__main__":
    c=build(); print(len(c),c[247],c[248],c[347])
