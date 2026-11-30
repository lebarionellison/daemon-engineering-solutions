# DAEMON ACE — Field / Cold-Pitch Battlecard
**Daemon Engineering Solutions | AI Velocity. Human Command.**

## 30-second introduction
“DAEMON ACE helps engineering teams review AI-generated infrastructure and agent-related configuration before changes move toward production. It highlights selected risky patterns, produces a review record with a SHA-256 digest, and gives engineers a clearer starting point for human review. It is designed to complement your existing CI/CD, cloud security and SOC tooling—not replace them.”

## Who to approach
- CTOs and founders using AI coding assistants or agent workflows.
- Platform, DevOps and SRE leaders responsible for Kubernetes and cloud delivery.
- Security engineering teams evaluating AI-generated infrastructure and configuration risk.
- Robotics and edge-AI teams that need controlled, reviewable delivery workflows.

## Discovery questions
1. Where does AI-generated infrastructure enter your development workflow today?
2. Who reviews Kubernetes permissions, container privilege and outbound network rules before merge?
3. How do you retain evidence of the review and approval for a change?
4. Which repositories or non-production workloads would be safe for a short diagnostic?

## Live demo sequence (5–7 minutes)
1. Open a sample Kubernetes YAML file containing a wildcard RBAC rule and a privileged container setting. Use synthetic values only.
2. Run: `node daemon-ace-cli/daemon-ace.js scan ./sample/`.
3. Show the findings and the generated `daemon-ace-receipt.json`.
4. Explain that the SHA-256 digest detects changes to the canonical receipt payload; it is not a digital signature, trusted timestamp or proof that a deployment was safe.
5. Show the `.healed.proposed` review copy. Emphasize that the CLI does not modify source files or apply a remediation.
6. If demonstrating GitHub integration, open a test pull request and show the DAEMON ACE workflow result and uploaded receipt artifact.

## Objection handling
**“We already have a scanner.”**  
“That's useful. DAEMON ACE is intended to complement existing scanners by focusing this demonstration on selected AI/infrastructure configuration patterns and producing a review artifact. We should map overlap before proposing a pilot.”

**“Does it block a production deployment?”**  
“The CLI and sample GitHub workflow provide a pull-request review signal. They do not enforce Kubernetes admission, network egress or production deployment controls. Those require separately engineered and validated integrations.”

**“Does it automatically fix the YAML?”**  
“It creates a separate review copy for a human to inspect. It does not overwrite source configuration or guess safe permissions.”

**“Are you SOC 2 or NIST certified?”**  
“No certification is claimed. We can discuss how review evidence may support an organization's internal control mapping; the customer and its auditors determine applicability.”

**“Can you guarantee savings or prevent outages?”**  
“No. We do not promise a fixed ROI or outage prevention. A diagnostic can establish a baseline and identify candidate improvements.”

**“Why should we pay if the CLI is free?”**  
“The CLI is an evaluation entry point. A paid engagement would be scoped around supported environments, team workflow, integration needs, reporting and engineering support. Do not promise features that have not been built and validated.”

## Pilot close
“Would you be open to selecting one non-production repository and a small set of representative manifests for a bounded diagnostic? We can agree on the checks, success criteria, data handling and deliverables before access is granted.”

## Guardrails for every demo
- Use synthetic manifests and fake credentials; never expose customer secrets.
- Do not connect to a customer cluster or execute remediation without explicit written authorization.
- Do not call the CLI a full vulnerability scanner, YAML parser, admission controller, egress firewall or compliance certification.
- Do not describe the receipt as immutable, signed or independently verified. It is a SHA-256 integrity digest over a defined JSON payload.
- Do not state latency, throughput, ROI, incident-loss figures or customer outcomes without measured evidence.
- Confirm pricing, scope and availability before making a commercial offer.
