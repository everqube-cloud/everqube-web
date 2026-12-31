const catalog=[
['java','Languages','Java','Objects','Collections','Concurrency'],
['python','Languages','Python','Data types','Functions','Iteration'],
['js','Languages','JavaScript','Scope','Arrays','Promises'],
['ts','Languages','TypeScript','Types','Narrowing','Generics'],
['csharp','Languages','C#','Value types','LINQ','Async tasks'],
['cpp','Languages','C++','Lifetime','Containers','Ownership'],
['go','Languages','Go','Values and errors','Slices','Goroutines'],
['linux','Tools','Linux','Files','Processes','Pipelines'],
['aws','Platforms','AWS','Storage','Compute','Messaging'],
['dsa','Foundations','Data structures & algorithms','Collections','Search','Complexity'],
['sql','Data','SQL','Joins','Aggregation','Window functions'],
['react','Frameworks','React','State','Lists','Effects'],
['spring','Frameworks','Spring Boot','Dependency injection','Web APIs','Transactions'],
['salesforce','Platforms','Salesforce Apex','Apex triggers','Bulk processing','Async design'],
['git','Tools','Git','Commits','Branches','Recovery'],
['docker','Tools','Docker','Images','Networking','Storage'],
['qa','Testing','QA & Selenium','Test design','Browser testing','Automation'],
['design','Architecture','System design','Caching','Queues','Reliability']
];
const material = `
#salesforce
Explain a change you would make before saving an account. Why use that trigger context?|Show the input, the field you change and why another write is unnecessary.
A new account needs a default region before it is saved. Which context fits?|Before insert|After delete|After undelete|Before insert lets you edit the incoming record directly. Check whether the value is blank first.
An import sends 80 contacts to one trigger invocation. What should the trigger process?|All incoming contacts|Only the first contact|One contact per query|Treat the context as a collection even when the page usually saves a single contact.
Which tool is designed for a job that repeats every night?|Scheduled Apex|Before update trigger|A formula field|A schedule starts work at a chosen time. A trigger depends on a record event.
How would you process contacts when their account changes tier?|Describe the comparison of old and new tiers, a set of affected IDs, a single child query and one collection update.
Which check avoids repeating work on every edit to an existing record?|Compare old and new field values|Check that the ID is present|Check that the name is populated|An ID identifies the record. The change in value identifies the event you care about.
A trigger queries children once per parent. Which redesign scales better?|Query using a set of parent IDs|Move each query into a helper|Sort the parents first|Gather IDs and query related children once outside the loop. Moving the query into a helper alone preserves its frequency.
How can you monitor a job using the ID returned by System.enqueueJob?|An AsyncApexJob lookup by ID|A validation rule|A formula field|System.enqueueJob returns a job ID. Query AsyncApexJob for its status and record the relevant business context separately.
A retry created duplicate fulfilment requests. How would you redesign the handoff?|Use a stable event key, persist the outcome and explain how a timeout is reconciled before a retry.
Why might a single static Boolean guard skip valid work?|Later batches in the same transaction may be skipped|It disables validation rules|It persists across all users forever|Prefer a meaningful change check and scope any guard to the specific operation. Test multiple chunks.
Two hundred parents each have thousands of children. Is a single child query necessarily safe?|No, total rows can still exceed limits|Yes, query count is the only limit|Yes, ordering removes row limits|Bulk queries reduce statement count but do not remove row or heap limits. Partition large work into bounded transactions.
A remote service may process the same queued request twice. What helps prevent duplicate effects?|A stable key honoured by the receiving service|A new key on every retry|A longer timeout alone|A retry must represent the same logical operation. The receiver needs to recognise the key and return the earlier outcome.
#sql
How would you list customers with no orders?|Explain a left join on customer ID and a filter for a missing non-null order key.
Keep every customer even if no order matches. Which join from customers to orders?|LEFT JOIN|INNER JOIN|CROSS JOIN|A left join keeps unmatched rows from its left side and fills the missing right fields with NULL.
A column contains 4, NULL and 8. What is COUNT(column)?|2|3|12|COUNT(column) ignores NULL values. COUNT(*) counts every row.
Which clause numbers rows within each department using a window function?|PARTITION BY department with ROW_NUMBER and an order|GROUP BY department alone|WHERE department IS NULL|Partitioning restarts the numbering per group without collapsing the rows.
How would you report all customers and their count of paid orders, including zero?|Explain the payment filter in the join condition and counting a non-null order key.
A LEFT JOIN must keep customers without paid orders. Where should the paid condition go?|In the ON clause|In WHERE as status = paid|In ORDER BY|A WHERE condition demanding a paid right-side row removes unmatched customers.
Which clause filters groups whose total exceeds 500?|HAVING SUM(amount) > 500|WHERE SUM(amount) > 500|ORDER BY amount|WHERE filters inputs before grouping. HAVING filters the resulting groups.
Two orders share a timestamp. How can ROW_NUMBER reliably select one as latest?|Add a unique ID as a tie-breaker|Order only by timestamp|Remove the partition|A unique secondary sort creates a deterministic order when timestamps tie. Agree which ID wins.
An order report doubled revenue after adding returns. How would you prove and repair it?|State the grain, count rows per order on each side, pre-aggregate and reconcile totals to an independent base.
One order has two lines and three payments. Joining both tables only by order ID produces how many combinations?|6|5|3|Each line pairs with every payment. Aggregate the measures to the order grain before combining them.
Why can SUM(DISTINCT amount) understate revenue after a join?|Different orders can have equal amounts|It counts NULL twice|It changes the join type|Deduplicate by the correct business key. Equal values can belong to legitimate separate events.
A rolling sum must use the current row and two preceding rows in a unique order. Which frame fits?|ROWS BETWEEN 2 PRECEDING AND CURRENT ROW|ROWS BETWEEN 3 PRECEDING AND CURRENT ROW|RANGE BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING|Two preceding rows plus the current one give at most three rows. This differs from a three-day time interval.
#java
How would you represent two customers with the same name but different IDs?|Separate identity from display fields. Explain which stable field defines equality and test two equal names.
Two different String objects both contain abc. Which compares their text?|a.equals(b)|a == b|a = b|For non-null strings, equals compares content. The equality operator on references checks identity.
Which collection models unique tags with no ordering requirement?|HashSet|ArrayList|ArrayDeque|A set admits no duplicate elements under its equality rules. An ordinary list allows duplicates.
Two threads share a counter. What does counter++ do conceptually?|Read, add and write|One indivisible operation by definition|Lock the counter automatically|A compound increment may lose updates if operations overlap. Shared updates need an appropriate coordination mechanism.
A map lookup breaks after editing a customer. Walk through your diagnosis.|Check which fields define equality and hashCode. Prefer a stable immutable key and test a lookup after changes.
A subclass supplies a new implementation of an inherited instance method with the same signature. What is this?|Overriding|Overloading|Boxing|Overriding changes behaviour through runtime dispatch. Overloading selects a different parameter signature.
Which collection preserves insertion order for unique entries?|LinkedHashSet|HashSet|PriorityQueue|LinkedHashSet combines set semantics with a predictable insertion encounter order.
Which operation on AtomicInteger increments one value atomically?|incrementAndGet()|get() then set(old + 1)|Reading it twice|A single atomic update prevents lost increments. Separate reads and writes still allow interleaving.
A thread pool backs up during traffic peaks. How would you bound the impact?|Measure arrival rate, queue depth and task time. Discuss bounded queues, rejection policy, retries and overload testing.
A record contains a mutable list. What does its final field guarantee?|The reference cannot be reassigned after construction|The list cannot be changed|All elements are deeply immutable|A final reference protects the binding only. A defensive copy may be needed for immutable state.
A key changes the field used in its hashCode after insertion. Why can lookup fail?|The computed bucket may change|The map automatically deletes the key|HashMap sorts keys alphabetically|Lookup relies on a consistent hash and equality. Avoid changing key identity while an entry is stored.
What is a risk when every worker in a fixed pool waits for new tasks submitted to that same pool?|Thread starvation deadlock|Unlimited new worker creation|Automatic task cancellation|If all workers block, queued subtasks cannot run. Avoid blocking dependencies within an exhausted executor.
#python
How would you count repeated words in a small file?|Describe normalising the input, counting with a dictionary and testing blank lines and mixed case.
Which is a mutable sequence?|list|tuple|str|A list supports in-place changes. Strings and tuples do not allow replacing an element.
What does a function return when execution falls off its end?|None|False|An empty list|A function without an explicit return value returns None. That differs from returning an empty collection.
What does range(2, 5) yield when iterated?|2, 3, 4|2, 3, 4, 5|3, 4, 5|The start is included and the stop is excluded. The default step is one.
A helper returns values from an earlier call. What would you inspect?|Check shared state and mutable defaults. Show two consecutive calls and initialise a new list per call.
After b = a, where a is a list, what does b.append(4) change?|The list referenced by both names|Only a private copy in b|Neither list|Assignment binds another name to the same object. A shallow copy creates a separate outer list.
Why can def collect(x, out=[]) retain earlier values?|The default object is made when the definition runs|Each call copies x|Python caches every return|Use None as a sentinel and create a list inside the function if each call requires independent state.
After fully consuming a generator, what does list(g) return on a second pass?|An empty list|The original data|A fresh generator|An exhausted generator does not restart. Create a new iterator or materialise values when repeat access is necessary.
Process a file larger than available memory while reporting malformed rows.|Propose bounded iteration, record-level validation, limits on retained errors and a restart strategy.
Why can a shallow copy of a nested list still reflect edits?|Inner objects remain shared|The outer list becomes read-only|Shallow copying clears inner values|A shallow copy duplicates the container. Copy nested objects selectively when isolation matters.
Lambdas in a loop all report the last loop variable. What captures each current value?|Bind it as a default argument|Use a larger list|Call the last lambda first|Closures resolve the shared binding later. A default argument evaluates when the function is defined.
A generator streams rows but memory still grows. Which operation defeats streaming?|Collecting every result into a list|Yielding one row at a time|Counting with one integer|Streaming only bounds memory when downstream consumers also avoid retaining all rows.
#js
How would you show only available products on a page?|Describe filtering items, rendering an empty state and testing a missing property.
Which declaration cannot be reassigned?|const|let|var|Const fixes the binding. It does not freeze an object stored in that binding.
Which method returns the elements that pass a test?|filter|map|join|Filter keeps matching elements. Map transforms each element and join creates a string.
What does calling an async function return?|A promise|Always a plain string|A timer ID|An async function returns a promise that settles with the returned value or thrown error.
Two search requests return in reverse order. How would you avoid stale results?|Track the latest request, ignore older responses and test both response orders plus the loading state.
Which declaration gives each iteration of a standard for loop a distinct counter binding?|let in the loop header|var in the loop header|A global counter|Block-scoped loop bindings let callbacks retain the value for their iteration.
What does Array.prototype.sort do to the array it is called on?|Reorders it in place|Always creates a new array|Returns a boolean|Copy before sorting if other consumers rely on the original order. Use a numeric comparator for numeric ordering.
What happens to Promise.all if one input rejects first?|The combined promise rejects|All other work is cancelled automatically|It resolves with partial results|Promise.all does not cancel the other operations. Use allSettled when every outcome is needed.
An import sends 50,000 requests at once. How would you redesign it?|Limit concurrency, define retry rules and record progress. Explain how to test a slow dependency.
A callback still accesses a large object after its outer function returns. Why?|A reachable closure retains its referenced binding|Every function keeps every object forever|Primitive values disable collection|A reachable closure can keep referenced state alive. Remove unused listeners and release references when finished.
Why can spreading an array of objects still allow shared mutations?|The element references are copied|Spread freezes each object|Spread removes keys|Copy the specific nested object you change as well as its containing array.
A resolved promise callback and a zero-delay timer are scheduled in one synchronous browser task. Which normally runs first?|The promise microtask|The timer|They execute simultaneously|The browser drains microtasks after the current task before taking the next timer task.
#ts
How would you model an optional display name?|Describe an optional property, a fallback for missing values and a test for an empty string.
Which annotation represents an array of strings?|string[]|string|[number]|A string array accepts zero or more strings. A tuple describes specific positions.
What does typeof x === "string" establish inside the true branch for an unknown value?|x is a string|x is a number|x is null|A runtime check narrows the static type so string methods become available.
What is T in function first<T>(xs: T[])?|A type parameter|A runtime default|A required class name|The type parameter describes a relationship between the elements and the function signature.
How would you represent success and failure responses without optional fields everywhere?|Use a tagged union, narrow on the tag and show how each branch receives the correct fields.
Why prefer unknown to any for external data?|It requires narrowing before most operations|It validates JSON automatically|It always represents a string|Unknown makes unsafe use a compile-time concern. Validate the runtime value separately.
An object has a kind field with distinct literal values for each variant. What can narrow the union?|A switch on kind|A type assertion to any|JSON.stringify alone|A discriminated union uses a shared literal property to determine which fields exist.
Which constraint permits reading a length property from T?|T extends { length: number }|T extends number|T extends boolean|Structural constraints allow any type with the required member, including arrays and strings.
A third-party response changed shape without breaking the build. How would you protect the boundary?|Explain erased types, runtime checks, failure handling and contract fixtures for incompatible payloads.
What protection does Readonly<T> normally add?|Shallow compile-time restrictions|Deep runtime freezing|Automatic schema checking|Readonly restricts assignments to top-level properties through that type. It does not change the runtime object.
What type can be used in a switch default to check exhaustiveness after all known variants are handled?|never|any|object|Assigning a remaining variant to never fails type checking when a newly added case is unhandled.
Why constrain an indexed accessor with K extends keyof T?|To restrict keys to those of T|To require numeric keys only|To clone T|The constraint links the input key to the object type. T[K] describes the corresponding property type.
#react
How would you build a searchable product list?|Keep the search text in state, derive visible items and handle an empty result.
What requests another render for a changed value in useState?|Calling the setter|Changing a local variable|Editing a prop|The state setter queues an update. Rendered values reflect the state snapshot for that render.
What helps React identify siblings after sorting?|Stable item keys|Their background colours|Identical names|A stable key associates each rendered item with its data across changes in order.
What is an appropriate use of an effect?|Synchronising an external subscription|Adding two props|Filtering local data during render|Effects connect a component to external systems. Simple derived values can be computed while rendering.
A counter should increment twice on one click. Explain how to do it.|Use two functional updates and describe how each receives the preceding queued result.
Two setCount(count + 1) calls use the same snapshot of 4. What is the next count?|5|6|4|Both calls request the same replacement value. Functional updaters can apply consecutive increments.
Why can array index keys cause trouble after inserting at the front?|Local state may follow the wrong item|React blocks all sorting|Indexes cannot be numbers|A position can refer to a different product after insertion. Prefer IDs tied to the data.
An effect subscribes to a room. What should its cleanup do?|Unsubscribe from that room|Create a second subscription|Reset unrelated state|Cleanup releases the old connection before the effect reconnects for a changed dependency or unmounts.
A search screen shows stale results and rerenders often. How would you isolate both issues?|Control response order in a test, discard stale responses and profile rendering before optimising.
When is lifting shared state appropriate?|Two siblings must agree on one selection|Each row needs independent hover state|A value never changes|Place shared state in the closest common owner and pass values and callbacks down.
A different document should reset an editor subtree. What can intentionally change its identity?|A different document key|A new CSS colour|The same key and component type|Changing a key creates a different component identity and resets its local state.
Why can an object created on every render retrigger an effect?|Its reference changes each render|React compares its JSON text|Every object is immutable|Effect dependencies use Object.is comparisons. Prefer the primitive inputs or construct the object inside the effect.
#spring
Explain how a controller gets its service without constructing it.|Describe the service bean, constructor injection and replacing the service in a unit test.
Who supplies a managed bean's constructor dependencies?|The Spring container|The HTTP client|The database driver|Spring resolves registered dependencies when it creates the bean.
Which annotation typically maps a GET request?|@GetMapping|@Entity|@Bean|The mapping connects a handler method with an HTTP GET route.
What is the usual goal of a database transaction?|Commit related changes together or roll them back|Sort URL paths|Start a server|A transaction defines a unit of work for participating resources.
How would you handle invalid input to a create endpoint?|Describe request validation, a clear client error, no write on failure and a test.
Two beans implement one interface. How can you select a named candidate explicitly?|Use @Qualifier|Increase the timeout|Return null|A qualifier narrows eligible beans at an injection point.
Which status commonly indicates a newly created resource?|201|404|503|A successful creation can return 201 and a Location header pointing to the new resource.
With default Spring rollback rules, which uncaught exception normally triggers rollback?|RuntimeException|Any checked exception by default|No exceptions|Unchecked exceptions normally trigger rollback. Configure explicit rules where checked failures must also roll back.
A database update succeeds but publishing the event fails. How would you design recovery?|Discuss a transactional outbox, an independent publisher, retries and duplicate handling.
Why can mutable request data in a singleton service cause errors?|Concurrent requests share the instance|A singleton runs on only one thread|Singletons cannot have methods|Keep per-request data local or use an appropriate scope rather than sharing mutable fields.
A client retries an order creation after a timeout. What can prevent a duplicate?|Store an operation key with the result atomically|Change the key each time|Always create a new order|The same logical request needs a stable identifier and a consistent result under concurrency.
With proxy-based transactions, why can a call to another method on this skip new transaction advice?|It bypasses the proxy|Every internal call starts a new transaction|The database disables Spring|Proxy advice runs when a call crosses the proxy boundary. Design the transaction boundary accordingly.
#git
Explain how to commit only the intended changes.|Inspect the diff, stage the relevant changes and review the staged diff before committing.
Which command displays the current working tree status?|git status|git tag|git version|Status summarises staged, unstaged and untracked changes.
What does a local branch usually reference?|A commit|A separate remote server|A copied repository|A branch is a movable name for a commit in the history.
Which command shows a history of commits?|git log|git add|git init|Use the log to establish what changed and when before choosing a correction.
How would you isolate an unrelated edit from a bug fix?|Describe patch staging, reviewing the index and testing the change independently.
What does git diff --staged normally compare?|The index with HEAD|Two remote servers|Only untracked files|The staged diff describes the proposed commit relative to HEAD.
Which operation normally creates new commit IDs when replaying changes onto a different base?|Rebase|Fetch|Status|A replayed commit has a different parent. Coordinate before rewriting shared history.
How can you undo a published change while retaining the original history?|Create a revert commit|Rename the directory|Delete a tag|Revert records an inverse change. Test the result, particularly if later work depends on it.
A release regression appeared within a long range of commits. How would you locate it?|Choose known good and bad revisions, automate a reproducible test and explain ambiguous results.
A tracked file has staged changes and newer unstaged edits. What does a plain git commit include from that file?|Its staged snapshot|Only its newest unstaged edits|Both versions as separate files|A normal commit uses the index. Review staged and unstaged changes separately.
A fix is needed on a second release branch without merging the whole source branch. What applies a selected commit's change?|Cherry-pick|Clone|Fetch alone|Cherry-picking applies a selected change and typically records a new commit. Check dependencies first.
Where might a recently moved local branch tip still be recorded?|Local reflog|Remote issue titles|Ignore patterns|Reflogs track local reference movements for a limited time. They are not permanent backups.
#docker
Describe how source code becomes a running container.|Explain the build instructions, image and runtime configuration.
What is a container image?|A packaged filesystem and configuration|A running process only|A network port|An image is a template. Running it creates a container with its own writable layer.
In a typical port mapping 8080:80, which port is on the host?|8080|80|Both must be 80|The host port is listed first. The second value identifies the destination in the container.
Which resource is designed to keep data outside a container's writable layer?|A named volume|A shell variable|An image label|An independently managed volume can outlive the container that used it.
A web container cannot reach its database in Compose. How would you diagnose it?|Check service names, shared networks, internal ports, readiness and application errors.
Why copy dependency manifests before application code during an image build?|To reuse dependency layers when only source changes|To remove all dependencies|To make every build uncached|Stable earlier inputs help preserve expensive cached steps.
On a standard shared Compose network, how should the app address the database container?|By database service name and internal port|Always via localhost|By image tag only|Localhost normally denotes the current container. Service discovery resolves the peer on the shared network.
Which mount directly maps a chosen host directory into a container?|Bind mount|Image label|Network alias|A bind mount uses a specific host path. A named volume is managed by Docker.
A release works locally but fails after replacing a container. Explain the checks.|Compare image digests, runtime settings, mounted files and dependency readiness before rolling back.
Why use a multi-stage build?|Copy runtime artifacts without shipping every build tool|Force every layer into the final stage|Start a network automatically|Separate compilation from the runtime image to include only needed outputs.
A service name resolves but connections fail just after startup. What could explain this?|The process is not yet accepting connections|DNS success guarantees readiness|The image has no tag|Service discovery and readiness are different. Check health and use bounded retries.
Why is a persistent volume alone insufficient as a backup?|Damaged data can persist too|It cannot store files|Volumes are always erased on restart|Persistence keeps state. Restore requires separate recoverable copies and tested recovery procedures.
#qa
How would you test a cart quantity field accepting integers from 1 to 9?|Name valid, invalid and boundary cases. State the expected behaviour for each.
Which set covers both limits and the nearest invalid values for 1 to 9?|0, 1, 9, 10|2, 3, 4, 5|1, 5, 7, 8|Boundary analysis checks values just inside and outside each limit.
Which tool controls a browser through the WebDriver interface?|Selenium WebDriver|A CSV reader|A compiler|WebDriver drives browser interactions. Assertions establish whether the expected behaviour occurred.
What makes a test result meaningful?|A clear expected outcome|A long pause|A large screenshot|An assertion compares actual behaviour with the expected result.
A test passes locally but fails intermittently in CI. What do you investigate?|Use traces and timestamps, isolate test data, review waits and repeat under controlled conditions.
What is a useful negative case for a required name field?|Submitting it empty|Submitting a valid name|Changing screen colour|The expected outcome should include clear validation and no unintended save.
A button becomes enabled after loading. What wait best reflects the need?|An explicit wait for the relevant condition|A fixed minute on every run|No check before clicking|A bounded condition wait responds to actual readiness and fails with a useful timeout.
Why avoid shared mutable test fixtures across parallel workers?|One test can change another's starting state|It increases screen resolution|It prevents assertions|Independent setup and unique data reduce order-dependent failures.
A release suite takes two hours and misses defects. How would you redesign it?|Map critical journeys, move suitable checks below the UI, track flaky tests and protect meaningful end-to-end coverage.
Which testing approach targets transitions between pending, confirmed and cancelled?|State transition testing|Random font changes|Counting test files|Model allowed and forbidden transitions. Check the resulting state and side effects.
What commonly causes a stale element reference after a redraw?|The stored element is no longer attached|The element has a long name|A test used an assertion|Wait for the intended updated state and locate the replacement element before acting.
A retry turns many first-run failures green. What should a dashboard preserve?|First-attempt failures and final results|Only final successes|Only the fastest run|Retries can hide instability. Preserve the original failure evidence and investigate recurring patterns.
#design
Sketch a product catalogue read path.|Follow a request through the API, cache and data store. Explain what happens on a cache miss.
What is a cache hit?|Requested data is found in the cache|The database always fails|A queue is empty|A hit can avoid a more expensive lookup. Cached data may need freshness checks.
What can a queue do for a slow background task?|Separate submission from processing|Guarantee instant completion|Eliminate all failures|Queueing lets workers process jobs independently. Pending work still needs capacity and monitoring.
Which measure describes request response time?|Latency|Storage size|Number of developers|Latency measures elapsed time. Throughput counts work per time interval.
A promotion causes sudden traffic spikes. How would you protect the service?|Estimate peak requests, identify limits, bound waiting and describe graceful degradation.
What does a cache TTL commonly limit?|How long an entry remains valid|The number of CPUs|The size of every response|Expiry limits reuse duration. It does not ensure immediate consistency after writes.
An at-least-once queue redelivers a job. What property helps consumers?|Idempotence|Longer job names|Random duplicate effects|Repeated processing of the same logical action should produce the same intended effect.
What does a p95 latency of 300 ms roughly mean?|95% of measured responses took at most 300 ms|Every request took 300 ms|The mean is 300 ms|A percentile describes a distribution boundary. Look at slower requests separately.
How would you handle a regional outage without promising zero data loss?|Define recovery goals, replication lag, failover ownership and how to reconcile writes after recovery.
A hot cache entry expires and many requests rebuild it simultaneously. Which technique helps?|Coalesce concurrent refreshes for the same key|Expire every key at once|Disable all request limits|One in-flight refresh per key reduces duplicate load on the source.
A message is acknowledged before durable processing. What if the worker crashes immediately afterward?|The work may be lost|It is guaranteed to finish|It will always be duplicated|Acknowledgement can stop redelivery. Coordinate durable progress with acknowledgement and handle retries safely.
Why add jitter to exponential retry delays?|To spread retries across time|To guarantee success|To remove the need for deadlines|Randomised delays reduce synchronised bursts. Limit attempts and total time too.
#csharp
How would you represent a discount that may be absent?|Distinguish a missing value from zero. Outline a nullable decimal and a test for each case.
Which type represents a possibly missing integer?|int?|int|bool|A nullable value type can hold null as well as values of its underlying type.
Which LINQ operation selects matching elements?|Where|Select|Count|Where keeps matching elements. Select projects elements into a different form.
Which keyword allows a method to await a task in ordinary C# method syntax?|async|static|sealed|An async method can use await to suspend execution until an operation completes.
A report runs the same database query twice. What could cause this?|Discuss deferred execution and repeated enumeration. Weigh materialising a bounded result against memory cost.
Why is decimal often preferred for base-ten price calculations?|It represents many decimal fractions exactly|It never needs rounding|It cannot overflow|Decimal stores base-ten values with finite precision. Rounding rules still matter.
Which call immediately materialises a LINQ sequence into a list?|ToList()|Where(predicate)|Select(selector)|ToList enumerates the sequence now. It can use substantial memory on large inputs.
What does Task.WhenAll provide?|A task completing after all supplied tasks finish|A lock on shared state|Guaranteed sequential execution|It coordinates completion. It does not impose an execution order or limit concurrency.
An API uses many blocking waits for asynchronous I/O. How would you approach a slowdown?|Measure queued work and request latency, remove blocking waits and test cancellation under load.
A record contains a mutable object. What can a standard with expression share?|The nested reference|No data at all|Only static fields|A standard record copy is shallow. Nested mutable state can remain shared.
Why might a helper work in LINQ to Objects but fail in a database query?|The provider cannot translate its expression|C# forbids all methods in queries|The database reads only strings|Provider translation support varies. Check generated SQL and avoid accidental unbounded client evaluation.
A CancellationToken is cancelled. What normally stops the work?|Cooperation from the operation|Automatic termination of all threads|A forced process restart|Pass the token through supported APIs and check it at appropriate boundaries in long loops.
#cpp
When would you choose a vector instead of a fixed array?|Explain runtime growth, contiguous storage and the cost of reallocating.
What is a local automatic object's usual lifetime?|Until its scope exits|Always until process exit|Only until the next line|A local automatic object is destroyed on scope exit. A reference to it must not outlive it.
Which container provides a growable contiguous sequence of ordinary integers?|std::vector<int>|std::list<int>|std::map<int,int>|A vector stores these elements contiguously and provides constant-time indexing.
Which smart pointer models exclusive ownership?|std::unique_ptr|std::shared_ptr|std::weak_ptr|A unique pointer owns a resource without sharing ownership. It can transfer ownership by moving.
A function copies a large vector just to inspect it. What change might help?|Discuss passing a const reference, lifetime requirements and when a copy is intentionally needed.
Why is returning a reference to a local automatic variable unsafe?|The object's lifetime ends on return|It creates a copy every time|The caller becomes its owner|The reference dangles after scope exit. Return a value when the caller needs an independent result.
When vector growth reallocates storage, what happens to old element references?|They are invalidated|They always remain valid|They become indices|Reallocation moves or copies the elements to new storage. Reacquire references after structural changes.
What happens when a unique_ptr is moved into another unique_ptr?|The destination takes ownership|The object is deep copied|Both pointers become owners|Ownership transfers and the source pointer becomes empty.
A service leaks nodes linked in both directions. What ownership issue might you investigate?|Draw the ownership graph, identify cycles and explain a non-owning back reference and a lifetime test.
Which principle ties resource release to object destruction?|RAII|Overloading|Template deduction|A resource-owning object's destructor releases its resource on scope exit, including normal exception unwinding.
What does reserve(100) on an empty vector guarantee on success?|Capacity for at least 100 elements|Size becomes 100|All elements are initialised|Reserve allocates capacity without adding elements. Resize changes the size.
Which pointer can observe a shared object without increasing the strong ownership count?|std::weak_ptr|std::shared_ptr|std::unique_ptr|Use lock to obtain a temporary shared owner if the object still exists. Weak links can break strong cycles.
#go
How would you return both a result and a recoverable failure from a Go function?|Describe multiple return values, checking err and testing the failure path.
What is the zero value of an int variable?|0|nil|1|A declared integer without an explicit initialiser starts at zero.
What does len return for a slice?|Its current element count|Its backing capacity|The size of each item|Length counts accessible elements. Capacity measures how far the slice can extend in the underlying array.
Which keyword starts a goroutine for a function call?|go|defer|range|The go statement starts an independent goroutine. The caller may need explicit coordination to await its work.
How could a helper unexpectedly modify a caller's slice?|Explain shared backing arrays, a concrete assignment and when copying is appropriate.
How do you normally report additional context while preserving an underlying Go error?|Wrap it with %w in fmt.Errorf|Discard the original error|Return nil|Wrapping supports inspection with errors.Is and errors.As while adding relevant context.
Why assign the result of append back to a slice variable?|It returns an updated slice that may have new storage|It always changes only the original length|It always sorts the slice|Append can allocate a new backing array and returns the updated slice header.
When does a send on an unbuffered channel complete?|When a matching receiver participates|Immediately with no receiver|Only after the channel is closed|An unbuffered channel synchronises a sender and receiver. A missing peer can leave a goroutine blocked.
A consumer stops early and upstream goroutines remain blocked. How would you fix the pipeline?|Describe ownership of cancellation, selecting on a done signal and testing early return.
Why might a non-nil error interface contain a nil pointer?|The interface still has a dynamic type|Nil pointers are always allocated|Errors are always strings|An interface is nil only when its type and value are both unset. Return an explicit nil error on success.
How can retaining a small subslice keep a large allocation live?|It references the backing array|It always copies the array|It converts the array to text|Copy the relevant portion to independent storage when retaining the larger array is too costly.
A worker must send a result or stop on cancellation. What fits?|A select with send and context done cases|A permanent unconditional send|Closing every receiver's channel|Select lets the worker observe cancellation even while a send cannot proceed.
#linux
How would you locate the configuration file used by a running service?|Start with service documentation, inspect the configured path and distinguish current from expected configuration.
Which command prints the current directory?|pwd|ls|cat|pwd displays the working directory. Relative paths are interpreted from that location.
Which command lists running processes in a snapshot?|ps|mkdir|echo|ps reports processes according to its options. A snapshot can differ from a continuous view.
What does a shell pipe normally connect?|One command's standard output to the next command's standard input|Two disk partitions|Two login sessions|Pipes compose text processing commands without requiring an intermediate file.
A report job fails only under a scheduler. How would you investigate?|Compare the working directory, environment, effective user and logged exit status. Use a reproducible fixture.
A path starts with a slash. How is it normally interpreted?|From the filesystem root|Relative to the current directory|As a shell variable|An absolute path begins at the process's filesystem root. A relative path depends on the working directory.
What does a non-zero exit status usually indicate?|A program-specific failure or condition|Always a successful write|The number of files created|Check each program's contract. Some tools also use distinct statuses for expected outcomes such as no match.
Which stream is typically used for diagnostics?|Standard error|Standard input|The working directory|Separating diagnostics from regular output makes pipelines easier to reason about.
A server reports full storage but visible file sizes seem much smaller. What would you check?|Compare filesystem and directory totals, open deleted files, mount boundaries and inode availability.
What does df generally report?|Space on mounted filesystems|Size of a single text line|CPU time by process|df reports filesystem usage. du estimates storage used by a set of files and directories.
A file is unlinked but a process still has it open. Why can space remain allocated?|The open file description keeps the file alive|Unlink always makes a backup|The file becomes a directory|File storage may be reclaimed only after the final link and open references disappear.
In Bash with pipefail disabled, what normally sets a pipeline's exit status?|The final command|The first command|The sum of all statuses|An earlier failure can be hidden by a successful final command. Consider explicit status handling in scripts.
#aws
How would you choose storage for user-uploaded images?|Explain object storage, access requirements, retention and how the application locates an uploaded object.
Which AWS service stores objects in buckets?|Amazon S3|Amazon EC2|Amazon SQS|S3 stores objects under keys in buckets. It is different from a block device.
Which service offers virtual server instances?|Amazon EC2|Amazon S3|Amazon Route 53|EC2 provides compute instances. Instance size and workload demand guide selection.
Which service provides managed message queues?|Amazon SQS|Amazon CloudFront|Amazon EBS|SQS buffers messages so producers and consumers can work independently.
An application needs to resize newly uploaded images. Outline a simple design.|Describe the source event, bounded worker, independent output location and handling of duplicate notifications.
Which storage service supplies block volumes for EC2 workloads?|Amazon EBS|Amazon SQS|Amazon SNS|EBS volumes provide block storage. Choose a storage model based on the workload's access pattern.
Why distribute application instances across availability zones?|Reduce dependence on one zone|Eliminate every possible outage|Avoid every network request|Multiple zones can improve resilience when traffic routing and dependencies support failover.
Why might the same standard SQS message reach a worker more than once?|Standard queues provide at-least-once delivery|All messages are broadcast by definition|Each message is processed exactly twice|Design the worker to tolerate duplicate deliveries, including retries after a failure.
A queue builds up while downstream writes slow down. How would you investigate?|Inspect oldest message age, processing latency, failed attempts and downstream capacity before scaling consumers.
Why separate input and output locations in an event-driven image pipeline?|Avoid output triggering the same transformation repeatedly|Make image files smaller automatically|Remove the need to handle errors|Restrict triggering events to the intended input keys so outputs do not create a feedback loop.
Which measurement helps diagnose slow requests hidden by a good mean?|Tail latency such as p99|Only the instance name|Only the bucket count|Tail latency shows the slower part of the distribution. Compare it to downstream timings.
A job routinely exceeds its SQS visibility timeout. What can happen?|Another worker may receive the message before completion|The queue is removed|The job always succeeds|Choose a suitable timeout or extend visibility while processing and keep processing idempotent.
#dsa
How would you check for duplicates in a list?|Compare a set-based scan with sorting. Explain memory cost and the empty input case.
Which structure removes the most recently pushed item first?|Stack|Queue|Set|A stack is last-in, first-out. Nested expressions and undo operations are common examples.
Which lookup repeatedly halves a sorted range?|Binary search|Linear scan|Breadth-first search|Binary search eliminates half the remaining range using a comparison and a sorted order.
What is the time complexity of scanning every item once with constant work per item?|O(n)|O(1)|O(n squared)|The work grows linearly with the number of items.
How would you find the shortest route through an unweighted graph?|Describe a queue, a visited set and a predecessor map. Include the unreachable case.
Which structure is normally used as the frontier for breadth-first search?|FIFO queue|Stack only|Sorted array of names|FIFO order visits nodes in successive distance layers in an unweighted graph.
When many sorted values are equal, what finds the first occurrence efficiently?|Binary search for the left boundary|Return the first midpoint match immediately|Check only the last element|Keep searching the left half after finding a possible match to locate the earliest matching index.
What is the combined time for two consecutive linear scans of the same list?|O(n)|O(n squared)|O(log n)|Add the two costs. The constant factor of two does not change the asymptotic class.
How would you retain the largest k values in a stream too large to store?|Keep a bounded min-heap, explain replacements and discuss duplicates and k greater than the stream length.
Which structure supports retaining the largest k values with the smallest retained value at its root?|A min-heap of size k|A stack of every value|A queue with no comparisons|When full, replace the smallest retained value only if the new value is larger.
Which method can handle a negative edge in a shortest path problem without a reachable negative cycle?|Bellman–Ford|Ordinary unweighted BFS|Standard Dijkstra without adjustments|Bellman–Ford relaxes edges repeatedly. Standard Dijkstra relies on non-negative weights.
What is the worst-case cost of searching an entirely skewed binary search tree with n nodes?|O(n)|O(log n)|O(1)|A skewed tree can become a chain. The search cost follows its height.
`;
const bank={};
for(const part of material.trim().split(/^#/m).filter(Boolean)){
 const [id,...lines]=part.trim().split('\n');
 bank[id]=Array.from({length:3},(_,i)=>lines.slice(4*i,4*i+4).map(s=>s.split('|')));
}
