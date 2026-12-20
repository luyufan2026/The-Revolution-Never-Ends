// Shared, versioned choice catalogue. The server resolves IDs into the exact wording;
// clients never supply the political text or the effect of a selected answer.
const option=(id,en,zh,textEn,textZh,extra={})=>({id,label:{en,zh},text:{en:textEn,zh:textZh},...extra});
export const DECLARATION_CHOICES=[
 {question:{en:'Who should hold political power?',zh:'政治权力应该属于谁？'},options:[
  option('citizens','All citizens','全体公民','We believe political power belongs to all citizens, who must be able to question those who govern.','我们相信政治权力属于全体公民，公民必须能够质疑掌权者。'),
  option('councils','Local elected councils','地方民选议会','We believe political power belongs to elected local councils that represent their communities.','我们相信政治权力属于代表各地共同体的民选议会。'),
  option('committee','A temporary revolutionary committee','临时革命委员会','We believe political power belongs to a temporary revolutionary committee until the country can hold national elections.','我们相信在全国选举得以举行之前，政治权力应由临时革命委员会行使。')
 ]},
 {question:{en:'What must a government never do?',zh:'政府绝不能做什么？'},options:[
  option('silence','Silence peaceful disagreement','压制和平异议','No government has the right to silence peaceful disagreement, even when its critics oppose the revolution.','任何政府都无权压制和平异议，即使批评者反对这场革命。'),
  option('above-law','Place itself above the law','让自身凌驾于法律','No government has the right to place its leaders above the law or deny a person a fair hearing.','任何政府都无权让领导人凌驾于法律，也无权剥夺个人获得公正听证的机会。'),
  option('abandon','Abandon basic living needs','放弃保障基本生活','No government has the right to abandon people who cannot meet their basic needs for food, housing, and care.','任何政府都无权放弃那些无法获得基本食物、住房与照护的人。')
 ]},
 {question:{en:'What are you willing to defend?',zh:'你们愿意捍卫什么？'},options:[
  option('change','The freedom to change the system','改变制度的自由','We are willing to defend the freedom to peacefully change the political system, including the one we create.','我们愿意捍卫和平改变政治制度的自由，包括改变我们亲手建立的制度。'),
  option('dignity','Shared resources and a dignified life','共同资源与有尊严的生活','We are willing to defend shared resources and the conditions of a dignified life for every person.','我们愿意捍卫共同资源，以及每个人有尊严地生活的条件。'),
  option('continuity','The survival of the new republic','新共和国的存续','We are willing to defend the new republic against the return of the old order, while debating the limits of that duty.','我们愿意捍卫新共和国，防止旧秩序回归，并持续讨论这项责任的边界。')
 ]}
];
export const CONSTITUTION_CHOICES=[
 {options:[
  option('people','Direct public authority','人民直接授权','Public power comes from the people. Citizens may vote on major constitutional decisions.','国家权力来自人民，公民可以投票决定重大的宪政问题。'),
  option('representatives','Elected representatives','民选代表授权','Public power is exercised by elected representatives who must regularly answer to their voters.','国家权力由民选代表行使，代表必须定期向选民负责。'),
  option('councils','A federation of local councils','地方议会联合授权','Local elected councils share public authority and appoint delegates to the national assembly.','地方民选议会分享公共权力，并向全国议会派遣代表。')
 ]},
 {safeguard:'amendment',options:[
  option('citizen-proposals','Citizen proposals and a referendum','公民提案与全民表决','Citizens may propose constitutional changes by petition. Amendments require a public vote.','公民可通过联署提出宪法修订，修订须经全民表决。',{protected:true}),
  option('parliamentary-vote','An elected parliamentary majority','民选议会多数表决','Elected representatives may amend the constitution after public debate and a two-thirds vote.','民选代表可在公开辩论后，以三分之二多数修订宪法。',{protected:true}),
  option('founding-approval','Founding committee approval','建国委员会审批','Every amendment requires approval from the founding committee, which retains a permanent veto.','任何修宪都须经建国委员会批准，委员会保留永久否决权。',{protected:false})
 ]},
 {safeguard:'opposition',options:[
  option('protected','Protect peaceful opposition','保障和平政治反对','Peaceful political opposition, independent publication, and public association are protected.','和平政治反对、独立出版与公共结社受到保障。',{protected:true}),
  option('judicial-review','Restrict direct violence, with court review','限制直接暴力，由法院审查','Opposition is lawful. Direct incitement to violence may be restricted only through independent judicial review.','政治反对合法；仅可经独立司法审查，限制直接煽动暴力的行为。',{protected:true}),
  option('licensed','Require political authorization','要求政治许可','Political groups may operate only with authorization from the governing revolutionary council.','政治团体须获得执政革命委员会许可，方可开展活动。',{protected:false})
 ]},
 {safeguard:'oversight',options:[
  option('expiry-review','90-day expiry and independent review','九十日期限与独立审查','Emergency powers expire after ninety days. Renewal requires parliament and independent judicial review.','紧急权力于九十日后失效，延期须经议会授权与独立司法审查。',{protected:true}),
  option('parliament-review','30-day expiry and independent review','三十日期限与独立审查','Emergency powers expire after thirty days. Parliament and an independent court must approve every renewal.','紧急权力于三十日后失效，每次延期均须获议会和独立法院批准。',{protected:true}),
  option('executive-renewal','Renewal by the executive','由行政机关自行延期','The executive may renew emergency powers until it declares the security crisis over.','行政机关可以自行延长紧急权力，直至其宣布安全危机结束。',{protected:false})
 ]},
 {safeguard:'transfer',options:[
  option('competitive-elections','Regular competitive elections','定期竞争性选举','Leaders may be replaced through competitive elections every four years, with independent oversight.','领导人可通过每四年举行一次、接受独立监督的竞争性选举被更换。',{protected:true}),
  option('limited-terms','Competitive elections and term limits','竞争性选举与任期限制','Leaders face competitive elections and may serve no more than two terms.','领导人须接受竞争性选举，任职不得超过两届。',{protected:true}),
  option('internal-succession','Succession within the ruling council','执政委员会内部交接','The ruling council chooses each new leader without an open public election.','每任新领导人由执政委员会内部选定，不举行公开的全民选举。',{protected:false})
 ]},
 {safeguard:'revolution',options:[
  option('peaceful-change','A protected right to peaceful change','保障和平改变制度的权利','The people retain the right to fundamentally change their institutions through peaceful and lawful procedures.','人民保留通过和平及合法程序根本改变现有制度的权利。',{protected:true}),
  option('constitutional-routes','Change through elections and amendments','通过选举和修宪改变','Citizens may replace the political system through open elections and constitutional amendment procedures.','公民可通过开放的选举与宪法修订程序更换政治制度。',{protected:true}),
  option('permanent-order','Protect an unchangeable founding order','保障不可更改的建国秩序','The founding political order is permanent. No procedure may fundamentally replace it.','建国政治秩序永久有效，任何程序均不得从根本上更换该秩序。',{protected:false})
 ]}
];
export const RESOURCE_CHOICES=[
 option('public','Public-led · 75% public / 25% private','公有为主 · 公有75% / 私有25%','Public institutions lead production and services; institutional accountability becomes especially important.','公共机构主导生产与服务，机构问责尤为重要。',{value:75}),
 option('mixed','Mixed · 50% public / 50% private','公私混合 · 公有50% / 私有50%','Public and private institutions share responsibility; their boundaries need ongoing negotiation.','公私机构共同承担责任，其边界需要持续协商。',{value:50}),
 option('private','Private-led · 25% public / 75% private','私有为主 · 公有25% / 私有75%','Private institutions lead much of production; access to essential services needs separate protection.','私营机构主导大量生产，基本服务的可及性需要另行保障。',{value:25})
];
export const REPORT_CHOICES={
 2:[
  option('protect-press','Protect independent publication','保护独立出版','The archive raises concerns about press freedom. Please protect independent publishers, including critics of the government.','档案引发了对出版自由的疑虑。请保护独立出版机构，包括批评政府的出版机构。'),
  option('independent-review','Request independent court review','要求独立司法审查','Please place disputed restrictions under independent court review, with clear standards and a right of appeal.','请将有争议的限制置于独立法院审查之下，并明确标准与上诉权利。'),
  option('retain-approval','Keep authorization, but publish its rules','保留审批，但公开审批规则','Please retain publication authorization for now, publish its rules, and record every refusal for later review.','建议暂时保留出版审批，但公开规则，并记录每次拒绝，以供日后审查。')
 ],
 3:[
  option('more-public','Recommend 75% public ownership','建议公有比例75%','Please allocate 75% to public ownership and strengthen public oversight of those institutions.','建议将公有比例调整为75%，并加强对公共机构的公众监督。',{proposal:75}),
  option('balanced','Recommend a 50/50 allocation','建议公私各50%','Please use a 50/50 public-private allocation and clearly divide the responsibilities for essential services.','建议采用公私各50%的分配，并明确基本服务的责任划分。',{proposal:50}),
  option('more-private','Recommend 25% public ownership','建议公有比例25%','Please allocate 25% to public ownership while keeping enforceable protections for access to basic services.','建议将公有比例调整为25%，同时保留可执行的基本服务保障。',{proposal:25})
 ],
 4:[
  option('independent-oversight','Request independent oversight','要求独立监督','The security archive raises concerns about unchecked authority. Please require independent review of emergency measures.','安全档案引发了对权力缺乏制约的疑虑。请对紧急措施设置独立审查。',{flag:true}),
  option('expiry','Request an automatic expiry','要求设置自动失效期限','Please keep an automatic expiry clause. Any extension of emergency authority should require a fresh public authorization.','请保留自动失效条款，任何紧急权力延期都应重新获得公开授权。',{flag:true}),
  option('retain-temporary','Keep temporary powers with a public record','保留临时权力并公开记录','Please retain the temporary security measures for now, while recording their use and reviewing their necessity.','建议暂时保留临时安全措施，同时记录其使用情况并审查其必要性。')
 ]
};
export function locale(value){return value==='zh'?'zh':'en';}
export function findOption(group,id){return group?.options?.find(o=>o.id===id);}
export function securityEntries(e){return [
 e.suspendAssembly?{en:'Parliamentary scrutiny is interrupted during declared emergencies.',zh:'紧急状态期间，议会审查被中断。'}:{en:'Parliament remains in session during emergencies.',zh:'紧急状态期间，议会继续运作。'},
 e.restrictGatherings?{en:'Public gatherings require authorization.',zh:'公共集会需要获得许可。'}:{en:'The right to peaceful assembly remains protected.',zh:'和平集会权利受到保障。'},
 e.surveillance?{en:'The archive records expanded state monitoring.',zh:'档案记录了扩大的国家监控。'}:{en:'Security services operate under ordinary surveillance limits.',zh:'安全机构的监控权受到普通法律限制。'},
 e.delayElection?{en:'Elections may be postponed under emergency authority.',zh:'选举可依据紧急权力被延迟。'}:{en:'The electoral calendar remains binding.',zh:'选举日程仍具有约束力。'},
 e.expirationClause?{en:'Exceptional powers expire after 90 days. Renewal requires fresh authorization.',zh:'特殊权力九十日后失效，延期需要重新授权。'}:{en:'No automatic expiry is recorded. Emergency authority can become routine.',zh:'档案中未记载自动失效期限，紧急权力可能成为常态。'}
];}
