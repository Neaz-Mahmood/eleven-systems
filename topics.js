// Study content. Each reading: [title, url, about-minutes, what it is]. Read ticks are saved by URL, so keep URLs stable. A trailing 1 marks extra reading.
// guess: [question, answer], asked before reading. The answers, key points, charts and sample answer stay hidden until the four lines are written.
// line: 0 = Reliability, 1 = Data and APIs, 2 = Staying simple, 3 = where all three meet
const TOPICS = [
{ id:'netflix', line:0, stop:'Netflix', title:'Chaos experiment design',
  focus:'Skip the philosophy. Study how one experiment is set up: how many users it can hurt, what stops it, and what gets measured afterwards.',
  guess:[
    ['Netflix wants to know what happens when one service fails. Why not break it for 1% of users and watch the usual dashboards?','A problem affecting 1% of users is hard to see in the total. ChAP gives that 1% their own small cluster and compares it with an equal group nobody touched.'],
    ['How much of a region’s traffic may all running experiments touch together?','At most 5%.'],
    ['What does Netflix give up by testing on real customers, and what does it get back?','A few people get a worse experience. In return it learns how services really fail together. Automatic stops and office-hours-only runs keep the price small.']],
  know:[
    ['Steady state','Pick a measurable output that means “working”. Netflix counts stream starts per second, not CPU.'],
    ['Two equal groups','ChAP sends a small slice of users (1% in the paper’s example) to a canary cluster with the fault, and the same share to an untouched baseline cluster.'],
    ['Blast radius','All running experiments together may touch at most 5% of traffic in any one region.'],
    ['Abort conditions','An experiment stops early if customer impact looks excessive. None run outside weekdays 9 to 5, or during a regional failover.'],
    ['Measuring after','The canary’s customer metrics and system health are compared statistically with the baseline’s, not with last week’s.']],
  read:[
    ['Automating chaos experiments in production','https://arxiv.org/abs/1905.04648',30,'The Netflix paper. Sections III and IV are the experiment design and the safety mechanisms.'],
    ['Principles of chaos engineering','https://principlesofchaos.org/',4,'The one-page method: hypothesis, variables, control group.'],
    ['The morning paper’s summary of ChAP','https://blog.acolyer.org/2019/07/05/automating-chaos-experiments-in-production/',8,'A shorter summary of the same paper.',1]],
  ask:['Why does ChAP build a new baseline cluster and not compare against the production cluster?','What would your own service’s “stream starts per second” be?','Which abort condition would you forget to add?'],
  model:['Failures between services only show up under real production traffic, but real customers are on that traffic.','Run small, automated, controlled experiments in production, with a matched baseline and automatic stop.','A few real users get a worse experience, and extra clusters cost money, in return for evidence no test environment gives.'] },

{ id:'google-sre', line:0, stop:'Google SRE', title:'SLIs, error budgets and load balancing',
  focus:'Read the chapters on measuring reliability, spending the error budget and spreading load. Skip the organisation charts.',
  guess:[
    ['At a 99.9% target, how many of a million requests may fail? What should happen once they all have?','1,000. In the example policy, all changes except urgent and security fixes then stop until the service is back within its target.'],
    ['Why would Google choose to be less reliable than it could be?','Chasing 100% slows new features and needs expensive, cautious designs. An agreed amount of failure buys speed.'],
    ['Every server gets the same number of requests. Why are some still overloaded?','Some requests cost far more than others, machines differ, and other jobs share the hardware. Counting requests isn’t the same as measuring load.']],
  know:[
    ['SLI, SLO','An SLI is a measurement, such as the share of requests that succeed. An SLO is the target you set for it.'],
    ['Error budget','One minus the SLO. At 99.9%, a million requests allow 1,000 failures.'],
    ['What the budget decides','While budget remains, releases go out. In the workbook’s example policy, once it is spent every change except urgent fixes and security stops until the service is back within its SLO.'],
    ['100% is the wrong target','Past a point, more reliability slows features and costs more, and users can’t tell.'],
    ['Overload','Good load balancing isn’t enough. Clients throttle themselves, and requests carry a criticality so the least important are dropped first.']],
  calc:1,
  read:[
    ['Service level objectives','https://sre.google/sre-book/service-level-objectives/',18,'Chapter 4. Choosing indicators and targets.'],
    ['Embracing risk','https://sre.google/sre-book/embracing-risk/',20,'Chapter 3. Where the error budget comes from.',1],
    ['Example error budget policy','https://sre.google/workbook/error-budget-policy/',3,'A real-shaped policy you can copy for your team.'],
    ['Load balancing at the frontend','https://sre.google/sre-book/load-balancing-frontend/',13,'Chapter 19. DNS and virtual IPs.',1],
    ['Load balancing in the datacenter','https://sre.google/sre-book/load-balancing-datacenter/',25,'Chapter 20. Why simple round robin spreads load badly.'],
    ['Handling overload','https://sre.google/sre-book/handling-overload/',21,'Chapter 21. Throttling, criticality and retries.',1],
    ['Alerting on SLOs','https://sre.google/workbook/alerting-on-slos/',21,'Turning a budget into pages that matter.',1]],
  ask:['What is the SLI a user of your product would choose?','Who can stop a release when the budget is spent, and would they?','What happens to a retry when the backend is already overloaded?'],
  model:['Product teams want speed and operations want stability, and arguing doesn’t settle it.','Agree one number, the SLO, and let the unspent error budget decide whether to ship.','Some user-visible failure is accepted on purpose, and features stop when the budget runs out.'] },

{ id:'stripe', line:1, stop:'Stripe', title:'Idempotency, versioning and compatibility',
  focus:'Learn how an API stays safe to retry and never breaks an old client. This is the part that saves your 2 a.m. page.',
  guess:[
    ['A charge request times out. What can the client safely do next?','Send it again with the same idempotency key. If the first one worked, the saved result comes back and the customer isn’t charged twice.'],
    ['Stripe changes the shape of a response. How do integrations written years ago keep working?','Each account is pinned to a version. Small change modules turn the new response back into the old shape, one step at a time.'],
    ['What does Stripe pay for not breaking old callers?','Every old version is more code to understand and maintain. So it reviews API designs early, to avoid needing a new version at all.']],
  know:[
    ['The ambiguous failure','When the connection drops after the server did the work, the client can’t know whether the charge happened.'],
    ['Idempotency key','The client sends a unique ID with the request and reuses it on retry, so the customer is charged once.'],
    ['Key details','In API v1, the first result is saved and replayed, even a 500. The same key with different parameters is an error, and keys can be removed after 24 hours.'],
    ['Pinned versions','An account is fixed to the API version of its first request. Versions are named by date and can be overridden per request.'],
    ['Change modules','Core code only knows the current version. Small modules walk a response back, one change at a time, to the version the caller expects.']],
  read:[
    ['Designing robust and predictable APIs with idempotency','https://stripe.com/blog/idempotency',7,'The core idea, plus client backoff and jitter.'],
    ['APIs as infrastructure: future-proofing Stripe with versioning','https://stripe.com/blog/api-versioning',9,'How the version change modules work.'],
    ['Idempotent requests','https://docs.stripe.com/api/idempotent_requests',3,'Today’s exact rules, including how API v2 differs.'],
    ['Implementing Stripe-like idempotency keys in Postgres','https://brandur.org/idempotency-keys',24,'By the author of Stripe’s post. The best one to build from.']],
  ask:['Your handler charges a card, then crashes before saving. What does the retry do?','Where would you store the key so it commits with the work itself?','Which of your past API changes would have needed a change module?'],
  model:['Networks fail mid-request, and customers’ integrations can’t be forced to upgrade.','Make every mutating call retryable by key, and translate new responses back to each caller’s pinned version.','Stripe carries the cost of storing keys and maintaining old behaviour for years so its users don’t.'] },

{ id:'cloudflare', line:0, stop:'Cloudflare', title:'Postmortems, and whether the fix held',
  focus:'Read two outages and their follow-up as one story: what broke, how it was stopped, and whether the promised fix was finished.',
  guess:[
    ['A routine change to database permissions broke a large part of the network. How could that happen?','A query began returning duplicate rows, which doubled a generated file. The proxy had a hard limit on its size and crashed instead of keeping the old file.'],
    ['Two outages came less than three weeks apart. What do you think they shared?','Both changes reached every server within seconds or minutes, with no gradual rollout, and met code that assumed its input was always valid.'],
    ['What does Cloudflare give up by rolling configuration out gradually?','Some speed. Its defences depend on reacting to new attacks quickly, so slower rollout is a real cost.']],
  know:[
    ['18 November 2025','A database permissions change made a query return duplicate rows. A bot-detection file doubled in size, passed a hard limit of 200 features, and the proxy crashed.'],
    ['Misleading symptoms','The file was rebuilt every five minutes, sometimes good and sometimes bad, so the network recovered and failed again. The team first suspected an attack.'],
    ['5 December 2025','Turning off an internal test tool hit an old bug. About 28% of HTTP traffic was affected for about 25 minutes.'],
    ['The shared cause','Both changes reached the entire network in seconds, with no gradual rollout. The first review had found this, but the fix wasn’t finished when the second outage hit.'],
    ['Did it hold?','In 2026 Cloudflare reported the work complete: gradual rollout for configuration, falling back to the last good file, and rules enforced in code review.']],
  bars:{ title:'Minutes until main traffic recovered', note:'18 November: 11:20 to 14:30 UTC, with full recovery at 17:06. 5 December: 08:47 to 09:12 UTC.', rows:[['18 November',190,'190 min'],['5 December',25,'25 min']] },
  read:[
    ['Outage on 18 November 2025','https://blog.cloudflare.com/18-november-2025-outage/',14,'Read the timeline before the explanation, and guess the cause.'],
    ['Outage on 5 December 2025','https://blog.cloudflare.com/5-december-2025-outage/',7,'Look for what it has in common with November.'],
    ['Code Orange: Fail Small, the plan','https://blog.cloudflare.com/fail-small-resilience-plan/',10,'What they promised.'],
    ['Code Orange: Fail Small is complete','https://blog.cloudflare.com/code-orange-fail-small-complete/',10,'What they say they delivered.'],
    ['Outage on 2 July 2019','https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/',21,'A classic: one regular expression used up the CPU.',1],
    ['All Cloudflare postmortems','https://blog.cloudflare.com/tag/post-mortem/',null,'Pick another once you have the habit.',1]],
  ask:['Which single safeguard would have shrunk both outages?','Who outside Cloudflare could check that the fix held?','What in your system still deploys everywhere at once?'],
  model:['Security data must reach the whole network fast, because attackers change quickly.','After two outages, treat configuration like code: roll out gradually, watch health, roll back automatically.','Configuration reaches the network more slowly, and teams do more work, so that a bad change stays small.'] },

{ id:'discord', line:1, stop:'Discord', title:'Migrating a live database',
  focus:'Follow a move of trillions of messages with no downtime, then learn the general pattern for changing a live table.',
  guess:[
    ['How would you move trillions of messages to a new database without going offline?','Write new messages to both, copy the history across, compare reads from both, then switch.'],
    ['Discord fixed something else before migrating. What would you fix first?','The traffic itself. Services in front of the database merged identical requests, because a busy channel could overload the new database too.'],
    ['The existing migration tool would take three months. Do you wait, or write your own?','They extended a library they already had, in an afternoon, and the estimate fell to nine days. That also let them drop a more complicated cutover plan.']],
  know:[
    ['Why move','177 Cassandra nodes, frequent pages, hot partitions and garbage-collection pauses.'],
    ['Protect the database first','Before migrating, they added data services that merge identical requests, so one busy channel makes one query.'],
    ['Dual write','New messages went to both databases while history was copied across.'],
    ['Speed changed the plan','The stock migrator estimated three months. Their own, written in Rust, estimated nine days, so they dropped the complicated time-based cutover.'],
    ['Prove it, then switch','A small share of reads went to both databases and the answers were compared before ScyllaDB became primary.'],
    ['Schema change is a cousin','Discord’s posts cover a change of database engine. For changing a schema on a live database, Stripe’s post below shows the four steps: write to both, move reads, move writes, remove the old data.']],
  bars:{ title:'Slowest 1% of historical message reads', note:'Cassandra ranged from 40 to 125 ms, and the bar shows the worst. The cluster also shrank from 177 nodes to 72.', rows:[['Cassandra',125,'40–125 ms'],['ScyllaDB',15,'15 ms']] },
  read:[
    ['How Discord stores trillions of messages','https://discord.com/blog/how-discord-stores-trillions-of-messages',14,'The 2022 migration to ScyllaDB.'],
    ['Online migrations at scale','https://stripe.com/blog/online-migrations',8,'From Stripe. The clearest guide to the four-step pattern.'],
    ['How Discord stores billions of messages','https://discord.com/blog/how-discord-stores-billions-of-messages',14,'The 2017 post. Compare what they expected with what happened.'],
    ['Talk: Cassandra to ScyllaDB','https://www.scylladb.com/tech-talk/how-discord-migrated-trillions-of-messages-from-cassandra-to-scylladb/',null,'The same story as a video.',1]],
  ask:['At which step can you still go back, and when is that lost?','The copy stuck at 99.9999%. What was in the last part?','What would you compare to prove two stores agree?'],
  model:['Trillions of messages, a struggling cluster and no permission to go offline.','Shield the database, write to both stores, copy history fast, compare reads, then switch once.','They wrote and ran their own migration tool and services, and paid for two clusters for a while.'] },

{ id:'figma', line:1, stop:'Figma', title:'When Postgres scaling steps pay off',
  focus:'Watch the order of the steps. Each one bought time for the next, harder one.',
  guess:[
    ['Your only Postgres database is running out of room. List what you’d try, cheapest first.','Bigger machine, read replicas, a connection pooler, separate databases for new features, then groups of tables moved out, and only then splitting single tables.'],
    ['Why not switch to a database that shards for you?','It meant a risky move between two different stores and relearning how to run one, with little time left. They knew Postgres well.'],
    ['What do you lose when one table is split across several databases?','Foreign keys and unique indexes across the whole table, simple transactions, and cheap queries that don’t name a shard.']],
  know:[
    ['Start','In 2020: one Postgres database on the largest AWS machine, with traffic growing about three times a year.'],
    ['Cheap steps first','A bigger instance, read replicas, a connection pooler, and new databases for new features bought about a year.'],
    ['Limit of replicas','Replicas don’t help with writes, and some reads can’t accept data that is slightly behind.'],
    ['Vertical partitioning','Move groups of related tables to their own databases. By the end of 2022 there were a dozen.'],
    ['Horizontal sharding','Needed when single tables reached billions of rows and neared the maximum disk operations. The first took nine months.'],
    ['Lowering the risk','They made tables behave as if sharded first, on one machine, and moved the data later. Rolling back stayed possible.']],
  read:[
    ['The growing pains of database architecture','https://www.figma.com/blog/how-figma-scaled-to-multiple-databases/',11,'The earlier steps. The place to start.'],
    ['How Figma’s databases team lived to tell the scale','https://www.figma.com/blog/how-figmas-databases-team-lived-to-tell-the-scale/',18,'Horizontal sharding, and why they stayed on Postgres.'],
    ['Figma’s next-generation data caching platform','https://www.figma.com/blog/figmas-next-generation-data-caching-platform/',14,'The caching part of the story.'],
    ['PGKeeper: the bouncer we needed for Postgres','https://www.figma.com/blog/pgkeeper-building-the-bouncer-we-needed-for-postgres/',18,'Replacing the connection pooler.',1]],
  ask:['Which signal told them each step was running out?','Which of your queries touch many customers’ data at once?','Which step is your own database on?'],
  model:['Fast growth on a relational model, a small team and little time before hard limits.','Take the cheapest step that buys time, then build narrow sharding on the Postgres they already knew.','They maintain their own query proxy, and developers work within sharding rules, instead of betting on a new database.'] },

{ id:'shopify', line:2, stop:'Shopify', title:'The modular monolith',
  focus:'Find out why they rejected microservices, and exactly where the boundaries sit inside one codebase.',
  guess:[
    ['Over a thousand developers have worked on one fragile codebase. Why might microservices not be the answer?','They bring many pipelines, network calls that are slow or fail, and changes that must be coordinated across services. Shopify wanted the boundaries without the extra deployments.'],
    ['Where would you draw the boundaries inside one codebase?','Around business areas such as orders, shipping and billing, not around technical layers.'],
    ['They gave components clean public interfaces. What could still go wrong?','Every component still depended on over half of the others, often in circles, so none could change alone. The direction of dependencies mattered more.']],
  know:[
    ['The pain','By 2016 the app was fragile: a small change could break something far away, and new developers needed too much context.'],
    ['Why not microservices','Many pipelines to run, network calls that add delay and failure, and refactors that need coordinated deploys.'],
    ['The choice','One codebase and one deployment, with enforced boundaries between areas.'],
    ['Where the boundary sits','Around business areas such as orders, shipping and billing, not around models and controllers. Each area owns its data and has a public interface.'],
    ['What they learned later','Clean interfaces weren’t enough. Every component depended on over half of the others, so the direction of dependencies mattered more.']],
  read:[
    ['Deconstructing the monolith','https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity',11,'The original decision, from 2019.'],
    ['Under deconstruction: the state of Shopify’s monolith','https://shopify.engineering/shopify-monolith',20,'What changed after three years. The honest one.'],
    ['Enforcing modularity in Rails apps with Packwerk','https://shopify.engineering/enforcing-modularity-rails-apps-packwerk',15,'The tool that checks the boundaries.',1],
    ['A Packwerk retrospective','https://shopify.engineering/a-packwerk-retrospective',15,'Why they removed one of its most popular checks.']],
  ask:['Which problem of theirs would microservices not have fixed?','How would you spot a circular dependency in your own code?','What would make you extract one service after all?'],
  model:['Over a thousand developers had worked in one fragile Rails codebase that still had to ship daily.','Keep one deployable app and enforce boundaries between business areas inside it.','Boundaries rely on tools and discipline, and everything still deploys together, but there is no network between parts.'] },

{ id:'whatsapp', line:2, stop:'WhatsApp', title:'What a tiny team chose not to build',
  focus:'Look for the things that are missing. Each missing feature or server is work nobody had to do.',
  guess:[
    ['You have 32 engineers and 450 million users. What would you refuse to build?','Ads, games and extras, and a permanent store of everyone’s messages on the server.'],
    ['For a small team, is it better to run a few huge servers or many small ones?','A few huge ones. The work of running servers grows with how many there are, not how many cores they have.'],
    ['What was the cost of not keeping messages on the server?','Chat history lived only on the phone, so users had to look after it. In return the servers could concentrate on passing messages along.']],
  know:[
    ['The ratio','High Scalability reported 32 engineers for 450 million active users at the time of the 2014 sale.'],
    ['Not built: ads and extras','No ads, games or gimmicks. The founders explained the ads decision in a blog post.'],
    ['Not built: a message archive','Chat history lived on the phone, not the server, so the hard part became moving messages, not keeping them.'],
    ['Not built: a server farm','Over 2 million connections on one machine in 2012. Fewer, larger machines are easier to run.'],
    ['Where the effort went','Into Erlang and FreeBSD. Going from 200,000 to 2 million connections was nearly all fixing contention.'],
    ['Then they backed off','By 2014 they ran about 1 million per server, since each was doing more work.']],
  read:[
    ['The WhatsApp architecture Facebook bought for $19 billion','https://highscalability.com/the-whatsapp-architecture-facebook-bought-for-19-billion/',24,'The best overview. Assembled from talks, not an official paper.'],
    ['How WhatsApp grew to nearly 500 million users','https://highscalability.com/how-whatsapp-grew-to-nearly-500-million-users-11000-cores-an/',14,'Notes on Rick Reed’s 2014 talk.'],
    ['Scaling to millions of simultaneous connections','https://www.erlang-factory.com/upload/presentations/558/efsf2012-whatsapp-scaling.pdf',10,'WhatsApp’s own 2012 slides (PDF).',1],
    ['1 million is so 2011','https://blog.whatsapp.com/1-million-is-so-2011',1,'The 2 million connections announcement.'],
    ['Why we don’t sell ads','https://blog.whatsapp.com/why-we-don-t-sell-ads',2,'A product decision that is also an engineering one.']],
  ask:['Which feature you maintain could you remove?','What would you drop to run with half the team?','Which data do you keep only because you always have?'],
  model:['Very few engineers, enormous growth and unreliable phones and networks.','Do one thing, keep little state and push each server very far with Erlang.','Fewer features and a rare skill set, plus deep work on the runtime itself, in return for a tiny operation.'] },

{ id:'zerodha', line:2, stop:'Zerodha', title:'A boring stack that pays its way',
  focus:'See how India’s largest stockbroker grew on ordinary tools, and which few places got special attention.',
  guess:[
    ['An app slows down every morning when the market opens. Where would you look first?','The database. Their rule is that it’s nearly always the bottleneck, usually through a missing index or a poor query.'],
    ['What would you put in front of a very busy Postgres database as a cache?','They used another Postgres. The team already knew how to run it.'],
    ['What does a team give up by hosting most of its own tools?','Some convenience: upgrades, backups and failures are theirs to handle. They get low cost and a system they fully understand.']],
  know:[
    ['The team','30 people in tech in 2020, self-funded and profitable, with about a million daily users.'],
    ['The stack','Go, Python, Postgres, Redis, Kafka, and Nginx and HAProxy. Mostly self-hosted, on physical racks plus AWS.'],
    ['The usual suspect','Their rule: the bottleneck is nearly always the database, and the cause is usually a missing index or a poor query.'],
    ['Postgres goes far','Hundreds of billions of rows, close to 20 TB, on four nodes, with another Postgres in front as the cache.'],
    ['Network as little as possible','Each extra service adds timeouts, retries and new ways to fail.'],
    ['When they add tools','Kubernetes came late, to make deployments uniform, not for speed.']],
  read:[
    ['Scaling with common sense','https://zerodha.tech/blog/scaling-with-common-sense/',20,'The main one. A list of rules you can argue with.'],
    ['Hello, world!','https://zerodha.tech/blog/hello-world/',11,'The team, the scale and the full stack.'],
    ['Working with PostgreSQL','https://zerodha.tech/blog/working-with-postgresql/',17,'Partitioning, vacuuming and indexing at their size.'],
    ['Being future ready','https://zerodha.tech/blog/being-future-ready-with-common-sense/',32,'Part two of common sense. Longer, on building to last.',1]],
  ask:['Which of your tools solves an organisation problem, not a technical one?','What makes a technology boring to you?','Their load is very predictable. Where would this advice fail?'],
  model:['A small self-funded team, strict regulation and huge spikes in market hours.','Use few, well-understood tools, host them yourself and tune the database before adding anything.','They do their own operations and skip some managed convenience, in return for low cost and full understanding.'] },

{ id:'cloud-exit', line:2, stop:'37signals', title:'Leaving the cloud: the maths',
  focus:'Work through the numbers yourself. Then decide which parts depend on their situation and wouldn’t apply to yours.',
  guess:[
    ['For which two kinds of application does 37signals say the cloud is worth it?','Very small, simple ones, and ones with wild swings in traffic. Theirs was neither.'],
    ['They spent about $700,000 on servers. How long until the savings covered it?','About half a year: it was recouped during the second half of 2023.'],
    ['What did they already have that would make this harder to copy?','Data centre space and power to spare, and a team used to running its own servers.']],
  know:[
    ['The argument','Cloud suits very small apps and wildly uneven traffic. Theirs was medium-sized and steady.'],
    ['The hardware','About $700,000 of servers, paid back during 2023, and expected to last five to seven years.'],
    ['The move','Seven apps came home in about six months in 2023. Work already done to containerise them made leaving easier.'],
    ['Storage last','About 10 PB of files stayed in S3 until a four-year contract ended, to be replaced by 18 PB of their own storage.'],
    ['The projection','Over $10 million saved in five years. These are the company’s own figures.'],
    ['Check the assumptions','They had data centre space, power and an operations team already. That is why the saving beat their estimate.']],
  bars:{ title:'Yearly cloud bill', note:'The $1.3 million left in 2024 was all S3 file storage. Source: 37signals, October 2024.', rows:[['Before',3.2,'$3.2M'],['2024',1.3,'$1.3M']] },
  read:[
    ['Why we’re leaving the cloud','https://world.hey.com/dhh/why-we-re-leaving-the-cloud-654b47e0',5,'The argument, October 2022.'],
    ['Our cloud spend in 2022','https://dev.37signals.com/our-cloud-spend-in-2022/',4,'The bill, line by line. Start here if you like numbers.'],
    ['We have left the cloud','https://world.hey.com/dhh/we-have-left-the-cloud-251760fb',5,'How the move went, June 2023.'],
    ['Savings will now top ten million over five years','https://world.hey.com/dhh/our-cloud-exit-savings-will-now-top-ten-million-over-five-years-c7d9b5bd',4,'The results, October 2024.'],
    ['Five grand a day to miss our S3 exit','https://world.hey.com/dhh/it-s-five-grand-a-day-to-miss-our-s3-exit-b8293563',2,'The storage move, 2025.'],
    ['Leaving the cloud','https://basecamp.com/cloud-exit',2,'Their index of everything on the subject.']],
  ask:['What would the total be if they had to hire three people?','At what monthly bill would you run this calculation?','Which cloud service would be hardest for you to replace?'],
  model:['A large, steady bill for predictable load, and a team that already ran servers.','Buy hardware, keep the space and staff they had, and move apps one at a time.','They own capacity planning and hardware failure, and lose instant scaling, for lower cost and more control.'] },

{ id:'latency', line:3, stop:'Latency numbers', title:'Jeff Dean’s latency numbers',
  focus:'Learn the orders of magnitude, not the exact values. Then ask what each tenfold rise in traffic makes you optimise next.',
  guess:[
    ['Roughly how many times slower is a round trip inside a datacenter than reading from memory?','About 5,000 times: 500 microseconds against 100 nanoseconds.'],
    ['A page needs 30 images of 256 KB from disk. How long one after another, and how long all at once?','Dean’s estimate is about 560 ms in turn and 18 ms in parallel, or more realistically 30 to 60 ms.'],
    ['Should you design today’s system for 100 times its current load?','No. Dean suggests 10 to 20 times. The best design at 100 times is often a different one, so plan to rewrite.']],
  know:[
    ['Three groups to remember','Memory takes nanoseconds, a trip inside the datacenter takes about half a millisecond, and crossing an ocean takes about 150.'],
    ['Do the sum before building','Dean’s advice is to estimate several designs on paper from these numbers and pick from the results.'],
    ['Design for 10 times, not 100','His slides suggest a design should survive 10 to 20 times growth, and that the right answer today is often wrong at 100 times.'],
    ['What moves','Networks and SSDs have improved a lot. The speed of light hasn’t, so distance still costs the same.']],
  bars:{ title:'How long things take', log:1, note:'Each step along the bar is ten times slower. Classic values from about 2012: newer hardware is faster, mostly in storage and networks.', rows:[['L1 cache',.5,'0.5 ns'],['L2 cache',7,'7 ns'],['Main memory',100,'100 ns'],['Read 4 KB from SSD',150000,'150 µs'],['Read 1 MB from memory',250000,'250 µs'],['Round trip in a datacenter',500000,'500 µs'],['Read 1 MB from SSD',1e6,'1 ms'],['Disk seek',1e7,'10 ms'],['Read 1 MB from disk',2e7,'20 ms'],['California to Netherlands and back',1.5e8,'150 ms']] },
  steps:[['1×','Queries and indexes. One database is enough.'],['10×','Round trips. Batch calls, pool connections, add a cache.'],['100×','The one machine. Add replicas, then partition or shard.'],['1,000×','The slowest 1% and distance. Move data closer to users.']],
  read:[
    ['Designs, lessons and advice from building large distributed systems','https://www.cs.cornell.edu/projects/ladis2009/talks/dean-keynote-ladis2009.pdf',18,'Dean’s own slides (PDF), with the numbers and worked estimates.'],
    ['Latency numbers every programmer should know','https://gist.github.com/jboner/2841832',3,'The well-known list. The comments argue about updates.'],
    ['Latency numbers by year','https://colin-scott.github.io/personal_website/research/interactive_latency.html',5,'Drag the slider to see which numbers changed.'],
    ['Napkin math','https://github.com/sirupsen/napkin-math',16,'Modern measured numbers, and practice problems.'],
    ['The tail at scale','https://research.google/pubs/the-tail-at-scale/',2,'Abstract by Dean and Barroso, with a link to the paper.',1]],
  ask:['How long does your slowest page spend on round trips alone?','Estimate one of your endpoints from these numbers, then measure it. How far off were you?','Which topic on this map is about removing a round trip?'],
  model:['Physics and hardware fix how long each operation takes, whatever the code looks like.','Estimate from known numbers first, and design for about ten times today’s load.','You accept a rewrite later, at a hundred times the load, so you don’t overbuild now.'] }
];

// Comparisons: the principle and the difference are shown only after the reader writes what the two share. Keep ids stable.
const PAIRS = [
{ id:'pair-shopify-whatsapp', of:['shopify','whatsapp'], about:'An online shop platform and a messaging app',
  principle:'Keep the number of separately running pieces small. Every extra one adds deployments, network calls and ways to fail.',
  differ:'Shopify kept one app because many people had to work in it, and pays for tools to hold its boundaries. WhatsApp kept few servers because few people had to run them, and pays with deep work on Erlang itself.' },
{ id:'pair-figma-discord', of:['figma','discord'], about:'Splitting one database, and leaving another',
  principle:'Prove the new path with real traffic before you depend on it, and protect the old database to buy time.',
  differ:'Figma stayed on the database it knew, made tables act sharded first, and kept a way back. Discord changed engine, and used comparison reads as proof before a single switch.' },
{ id:'pair-netflix-cloudflare', of:['netflix','cloudflare'], about:'Breaking things on purpose, and by accident',
  principle:'Limit how much any one change can touch, watch real health signals, and stop automatically.',
  differ:'Netflix built these limits before running its experiments. Cloudflare already had them for software releases, and extended them to configuration after two outages.' },
{ id:'pair-zerodha-cloud-exit', of:['zerodha','cloud-exit'], about:'A stockbroker and a project management company',
  principle:'Choose for the load you really have, not the one you imagine, then own what you understand well.',
  differ:'Zerodha grew up on simple, mostly self-hosted tools. 37signals went to the cloud, measured the bill and came back, so it paid to learn the same thing.' },
{ id:'pair-google-sre-latency', of:['google-sre','latency'], about:'An error budget and a table of numbers',
  principle:'Do the sum before the argument. A shared number settles a decision that opinions can’t.',
  differ:'An error budget is a number people agree on, and could set differently. Latency is a number that physics and hardware give you.' },
{ id:'pair-stripe-shopify', of:['stripe','shopify'], about:'An API used by strangers, and a codebase used by colleagues',
  principle:'Put a clear edge around the part that changes, so the rest doesn’t need to know.',
  differ:'Stripe can’t change its callers, so it translates for them. Shopify can change both sides, and learned that a clean edge isn’t enough if everything still depends on everything.' }
];
