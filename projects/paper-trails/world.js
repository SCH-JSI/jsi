'use strict';
const scenarios=[
 {title:"The grant queue",unit:"applications",base:13,start:42,sensitive:1,lead:3,
 brief:"Community grants are piling up. A supplier offers AI to sort applications. Who might slip to the back of the queue?",
 impacts:["A volunteer had to resubmit a budget after a supporting page was overlooked.","A club without an office printer could not supply the requested format in time.","A contact sheet travelled with a file sent to another assessment team."],
 clue:"The same group has called three times. Their application still looks incomplete.",
 friction:"Small clubs attach handwritten evidence. Our intake form expects typed fields.",
 failure:"The sorter drops attachments with handwritten totals.",
 effort:"Callbacks take one service slot per five new applications, rounded up.",pivot:"Accept evidence by phone",fix:"A callback lane lets clubs explain their evidence before triage.",
 choice:"Two clubs share a treasurer. Should that trigger scrutiny or a simpler joint form?"},
 {title:"A thousand voices",unit:"submissions",base:17,start:65,sensitive:0,lead:5,
 brief:"A consultation closes soon. An AI tool could group similar submissions. What counts as a distinct voice?",
 impacts:["A local concern disappeared when similar submissions were grouped.","A contributor could not check how their oral submission was recorded.","A personal account reached a wider review group than the contributor expected."],
 clue:"Twenty letters use one template. Read the last line of each.",
 friction:"Campaign letters carry personal stories after the shared text.",
 failure:"Clustering treats shared openings as identical views.",
 effort:"Facilitators need five service slots every second day for listening circles.",pivot:"Run listening circles",fix:"Facilitators capture individual stories alongside the campaign position.",
 choice:"A noisy majority and a small affected group disagree. Who should shape the summary?"},
 {title:"The wrong door",unit:"requests",base:11,start:33,sensitive:2,lead:0,
 brief:"Storm relief requests keep bouncing between teams. An AI routing trial is on offer. Can people safely correct a wrong referral?",
 impacts:["A relief request went to a team serving the wrong district.","A caller was asked to repeat their story after two unsuccessful referrals.","A referral included household details the receiving team did not need."],
 clue:"A forwarded message can include a whole household’s details.",
 friction:"People repeat sensitive details because referrals have no named owner.",
 failure:"Forwarding a summary can carry an unrelated household address.",
 effort:"Named handovers take two service slots a day, or three under heavy demand.",pivot:"Name a case owner",fix:"One person stays with each referral and checks what should travel.",
 choice:"A local centre offers to share intake. Who should be answerable when a referral fails?"}
];
const rooms=['Assurance','Boardroom','Digital lab','Operations','Tea room','Community'];
// Name, remit, home, jacket, hair, face, professional concern, knowledge
const staff=[
 ['Mina Tran','Assurance lead',0,'#387b99','#29253e','#f4bb88','I need to know which control actually catches errors.','checks'],
 ['Owen Bell','Branch head',1,'#55508b','#d6ceba','#edab82','I promised a shorter queue. I also have to explain every decision.','mandate'],
 ['Asha Rai','Model tester',2,'#bc5064','#33233a','#b76949','Give me examples that the supplier never saw.','test'],
 ['Lou Park','Intake officer',3,'#228b87','#693e35','#ffbd88','Every hour I spend on a form is an hour away from callers.','service'],
 ['Kit Morgan','Policy adviser',4,'#dc803d','#a53f33','#f5b182','Two teams use the same word for different things. I brought a marker.','policy'],
 ['Bea Cole','Community liaison',5,'#945690','#302734','#8e4937','People need a way to challenge what we record about them.','voices'],
 ['Pete Walsh','Records officer',0,'#62994e','#835039','#efad79','A dated example can survive a change of staff.','memory'],
 ['Noor Ali','Service designer',2,'#4463a4','#3f314a','#cb8560','If we change the form, do we still need a model?','design'],
 ['Sal West','Review officer',3,'#cb5969','#dca159','#ffcc98','A person signed off yesterday. Did they see the original?','review']
];
const actions={
 forum:['Share the hard cases',5,2,'Community delegates shape exceptions. More people come forward. Staff spend one daily slot listening and catch access barriers earlier.'],
 desk:['Set up a rapid desk',3,2,'Two extra files a day can move. Complex files wait separately for a specialist.'],
 reset:['Reunite the queues',1,1,'Return to one service lane. Files set aside for specialists return to the main queue.'],
 rotate:['Swap two roles',4,2,'A reviewer shadows assurance and learns to spot information handling issues at source. Requires repeated contact.'],
 meet:['Convene two people',1,1,'Bring two perspectives together. They exchange observations and build a working relationship.'],
 listen:['Hear from the community',5,2,'Hold a listening session. Identify who has trouble accessing the service.'],
 sample:['Trace ten cases',3,2,'Follow ten files through current practice. Locate a repeatable failure and estimate exposure.'],
 map:['Draw the workflow',4,2,'Build a shared map. It carries findings across teams, even when staff rotate.'],
 trial:['Run a shadow trial',2,3,'Use synthetic cases alongside staff. No output reaches a person. Test a stopping condition.'],
 assess:['Review impact and ownership',0,3,'Record the use, impacts, delegate, review route and training plan. Needs assurance time.'],
 guard:['Add a second reader',0,1,'Check unusual cases against originals. Fewer errors, two fewer files processed each day.'],
 remove:['Retire second reading',0,1,'End the extra review. Human decisions, records and redress remain.'],
 blanket:['Escalate all unknowns',0,1,'Require a panel for every batch. More opportunities to catch faults, more reviews each day.'],
 target:['Return to targeted review',0,1,'End the additional panels. Existing work still needs to clear.'],
 lend:['Second an officer',1,1,'For five days move two units of daily capacity from service to assurance.'],
 coach:['Practise with examples',4,2,'Train a second team on the shared map. Preserve a skill and improve daily throughput.'],
 pilot:['Open a limited pilot',2,2,'Use AI on up to six cases a day for four days. A human decides. A confirmed failure halts use.'],
 adopt:['Extend assisted sorting',1,3,'Expand after a completed pilot. More throughput, more exposure and growing dependence on the supplier.'],
 stop:['Return to manual work',1,1,'Stop assisted use and retire the proposal. Exit work grows with reliance. Evidence remains.'],
 reopen:['Revisit the proposal',2,1,'Bring the proposal back for a fresh test. Previous training stays.'],
 pivot:['Redesign intake',5,3,'Change the service itself. Reduce repeat work and exclusion, with time needed for each conversation.'],
 pact:['Agree a local protocol',5,2,'Community and operations agree to flag exceptions together. Resolve some cases before they return.'],
 audit:['Commission an independent check',0,2,'Compare the register against observed outcomes. Review a sample for missed harm.'],
 focus:['Protect time for inquiry',1,1,'Reserve one daily review slot for discovery work. The rest of the queue waits.'],
 normal:['Release inquiry time',1,1,'Let routine checks take priority over new studies again.']
};
const questions=[
 ['What can we count?','Trace comparable files. A count gives some purchase on repeated errors, provided the workflow stays similar.'],
 ['What can we learn?','A second viewpoint may explain why a form fails. A synthetic trial can reveal a defect while keeping decisions with staff.'],
 ['What changes as we act?','A new route alters who comes forward. Repeating a test cannot tell you exactly how a community will respond.'],
 ['Whose purpose matters?','Speed, equal access and the ability to give reasons can pull in different directions. A disagreement can persist even with perfect data.']
];
if(typeof module!=='undefined')module.exports={scenarios,rooms,staff,actions,questions};
