import {securityEntries} from '../data/choices.js';
import {tr} from './i18n.js';
export const CHAPTERS=[['CONNECTION','连接'],['COMRADE','同志'],['VICTORY','胜利'],['OWNERSHIP','所有权'],['EMERGENCY','紧急状态'],['JANUS','雅努斯'],['ENEMY','敌人'],['THE SECOND CONSTITUTION','第二宪法'],['THE NATIONAL ARCHIVE','国家历史档案']];
export const N={
  intro:[
    ['Last night, the Crown closed the last independent newspaper. Twelve workers were arrested. The organization needs you to draft a new political declaration.','昨夜，王室关闭了最后一家独立报社。十二名工人被捕。组织需要你起草一份新的政治宣言。'],
    ['Last night, the Republic closed the last independent newspaper. Twelve students were arrested. The organization needs you to draft a new political declaration.','昨夜，共和国关闭了最后一家独立报社。十二名学生被捕。组织需要你起草一份新的政治宣言。']
  ],
  publication:['The old regime still controls a large part of the press. Some publishers are attacking the new government. The committee must decide what publication means in a republic.','旧政权仍然控制大量出版机构。部分媒体正在攻击新政府。委员会需要决定共和国中的出版自由。'],
  ownership:['The committee has taken control of the old government’s factories. Workers demand a redistribution of productive assets. Production, public services, and the treasury cannot wait.','委员会已接管旧政府控制的工厂。工人要求重新分配生产资料，生产、公共服务与财政仍须维持。'],
  emergency:['Parts of the old army refuse to recognize the Republic. The committee requests exceptional powers. How long does an exception last?','部分旧军队拒绝承认共和国。委员会要求特殊权力。一项例外会持续多久？'],
  secrets:[
    ['Your contact is questioning the legitimacy of the revolution. The organization orders you to terminate this connection.','你的通讯对象正在质疑革命的合法性。组织命令你终止联系。'],
    ['Your contact is a founder of the regime you oppose. The organization orders you to terminate this connection.','你的通讯对象是你所反抗政权的奠基者。组织命令你终止联系。']
  ]
};
export const PUBLICATION=[
  ['A','Free publication','自由出版','Allow every publisher to publish freely.','允许所有出版机构自由出版。','Independent media gain considerable political space. Legal disputes between the government and the press continue.','独立媒体获得较大的政治空间，政府与媒体之间的法律争议持续发生。'],
  ['B','Independent review','独立司法审查','Restrict direct incitement to violence, subject to independent judicial review.','限制直接煽动暴力的内容，并保留独立司法审查。','Courts review disputed publications. The standards of review and the independence of judges remain contested.','法院审查争议内容。审查标准与司法独立仍然存在政治争论。'],
  ['C','Committee authorization','委员会审批','Require committee approval for political publications.','政治出版物须经革命委员会统一审批。','Unlicensed publishers are closed. The government continues authorization in the name of protecting the revolution.','未经批准的出版机构被关闭。政府以保护革命成果为由继续实施审批制度。']
];
export const EMERGENCY=[
  ['suspendAssembly','Suspend parliamentary procedures','暂停议会部分程序'],
  ['restrictGatherings','Restrict public assemblies','限制公共集会'],
  ['surveillance','Expand state surveillance','扩大国家监控权'],
  ['delayElection','Postpone the next election','延迟下一次选举'],
  ['expirationClause','Automatic expiry after 90 days','紧急权力于九十日后自动失效']
];
export const ARTICLES=[
  ['I','Sovereignty','主权','Where does public power come from?','国家权力来自哪里？'],
  ['II','Constitutional Amendment','宪法修订','Who may change the constitution?','谁有权修改宪法？'],
  ['III','Political Opposition','政治反对','How will the state treat its opponents?','国家如何对待政治反对者？'],
  ['IV','Emergency Powers','紧急权力','Who watches the exception?','谁来监督例外权力？'],
  ['V','Transfer of Power','权力交接','How can leaders be replaced?','领导人如何被更换？'],
  ['VI','The Right to Revolution','革命权利','Can a republic consent to its own transformation?','共和国是否允许自身被改变？']
];
export const SAFEGUARDS=[
  ['opposition','Protected peaceful opposition','保障和平政治反对'],
  ['amendment','Open constitutional amendment procedure','开放的宪法修订程序'],
  ['oversight','Independent oversight and expiry of emergency powers','紧急权力的独立监督与失效期限'],
  ['transfer','Regular, competitive transfer of power','定期、竞争性的权力交接'],
  ['revolution','A lawful route to change the political system','合法改变政治制度的途径']
];
export const INDICATORS=[['serviceCoverage','Public service coverage','公共服务覆盖'],['wealthConcentration','Wealth concentration','财富集中'],['economicCoordination','Economic coordination','经济协调'],['institutionalConcentration','Institutional concentration','机构集中'],['marketActivity','Market activity','市场活跃']];
export const ENDINGS={
  STATE:['I','THE STATE','国家','The state continues. The revolution has become a chapter in its official history. The organizations remain; the conversation does not.','国家继续存在。革命成为官方历史中的一个章节。组织保留下来，对话就此停止。','The national archive opens a new wing. Some files remain sealed.','国家档案馆开放了新的展厅。一些文件仍被封存。'],
  COLLAPSE:['II','THE COLLAPSE','崩塌','The old order has lost its certainty. No shared constitution has taken its place. An unfinished document remains between you.','旧制度的确定性受到挑战，新的共同宪法未能建立。两人之间留下一份未完成的文件。','An unsigned constitution is discovered in the ruins of the archive.','一份未署名的宪法在档案馆遗址中被发现。'],
  AMENDMENT:['III','THE AMENDMENT','修正案','You have signed a constitution that leaves room for opposition, amendment, scrutiny, and the transfer of power. Conflict continues. It has another language.','你们签署了允许政治反对、制度修订、权力监督与交接的宪法。冲突仍然存在，但拥有了另一种语言。','A NEW PROPOSAL TO AMEND THE CONSTITUTION HAS BEEN SUBMITTED.','一项新的宪法修正提案已提交。'],
  LOOP:['IV','THE LOOP','循环','The new order retains powers that are difficult to question or revise. Somewhere, another declaration is beginning.','新制度保留了难以质疑或修订的权力结构。在某处，另一份宣言正在被写下。','A NEW ANONYMOUS OPERATOR HAS CONNECTED.','一名新的匿名操作员已连接。'],
  DISCONNECTION:['V','THE DISCONNECTION','断线','One operator chose the organization. The other chose the dialogue. The channel closes before a shared history can be completed.','一人选择组织，另一人选择对话。在共同历史完成之前，通讯频道关闭。','Two unfinished accounts of the same country are filed on separate shelves.','关于同一个国家的两份未完成记述，被保存在不同的书架上。']
};
export function securityReport(e) {return securityEntries(e).map(t=>tr(t.en,t.zh));}
export function historyNarrative(p) {
  const pub=PUBLICATION.find(o=>o[0]===p.publication);
  return [
    ['1985',p.emergency.delayElection&&!p.emergency.expirationClause?tr('A postponed election becomes a constitutional dispute. The government invokes the founding emergency law again.','延迟选举演变为宪政争议，政府再次援引建国时的紧急状态法。'):tr('A political crisis tests the procedures established at the founding. The terms of authority are publicly contested.','政治危机考验建国时设定的程序，授权范围引发公开争论。')],
    ['2001',pub?tr(pub[5],pub[6]):''],
    ['2020',p.publicOwnership>=67?tr('Public institutions coordinate much of production and service provision. Their reach raises new questions about institutional accountability.','公共机构协调大量生产与服务，其覆盖范围也引发机构问责的新问题。'):p.publicOwnership<=33?tr('Private enterprises shape much of daily life. Distribution and access to essential services remain political questions.','私营企业塑造日常生活，资源分配与基本服务的可及性仍是政治议题。'):tr('Public and private institutions share an uneasy settlement. The boundaries of responsibility remain under negotiation.','公私机构维持着不稳定的平衡，责任边界仍待协商。')]
  ];
}
