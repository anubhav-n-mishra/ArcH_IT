# Universal 46 topic checklist

Use the [implementation brief](README.md) to review each topic. Check a box only after the lesson, examples, animation, exercise, feedback and worked solution pass review in the app. A box measures authoring progress, separate from a learner’s **Mark practiced** action.

The [baseline catalog](https://github.com/anubhav-n-mishra/ArcH_IT/tree/5e61aec73da004116abd90a5a5c5af4089c2b007/src/matrix) has 545 IDs in 46 domains. Preserve the ID, title, priority and domain of each entry. Repeated titles cover different decisions. Use the ID in the route, for example `#/matrix/m01-1`.

## 01 · Software & Product Fundamentals

[10 topics](../../src/matrix/01.json)

- [ ] `m01-1` Software development lifecycle · Must
- [ ] `m01-2` Product lifecycle · Must
- [ ] `m01-3` Software product types · Must
- [ ] `m01-4` Business models · Must
- [ ] `m01-5` Build vs buy vs partner · Should
- [ ] `m01-6` Technical vs business requirements · Must
- [ ] `m01-7` Non-functional requirements · Must
- [ ] `m01-8` Quality attributes and trade-offs · Must
- [ ] `m01-9` Product assumptions · Should
- [ ] `m01-10` Definition of done · Must

## 02 · Requirements Engineering

[10 topics](../../src/matrix/01.json)

- [ ] `m02-1` Functional requirements · Must
- [ ] `m02-2` Non-functional requirements · Must
- [ ] `m02-3` Acceptance criteria · Must
- [ ] `m02-4` User stories and use cases · Should
- [ ] `m02-5` Abuse cases · Should
- [ ] `m02-6` Requirements traceability · Should
- [ ] `m02-7` Requirements prioritization · Must
- [ ] `m02-8` Requirements change control · Must
- [ ] `m02-9` Compatibility requirements · Should
- [ ] `m02-10` Regulatory/customer requirements · Conditional

## 03 · Architecture & System Design

[12 topics](../../src/matrix/01.json)

- [ ] `m03-1` Architecture styles · Must
- [ ] `m03-2` Separation of concerns · Must
- [ ] `m03-3` Coupling and cohesion · Must
- [ ] `m03-4` C4/context/container/component modeling · Should
- [ ] `m03-5` Data-flow diagrams · Must
- [ ] `m03-6` Trust-boundary diagrams · Must
- [ ] `m03-7` Deployment architecture · Must
- [ ] `m03-8` Failure-domain design · Must
- [ ] `m03-9` Architecture Decision Records · Must
- [ ] `m03-10` Architecture review · Should
- [ ] `m03-11` Capacity assumptions · Should
- [ ] `m03-12` Architecture fitness functions · Optional

## 04 · Data Architecture & Storage

[15 topics](../../src/matrix/01.json)

- [ ] `m04-1` Data modeling · Must
- [ ] `m04-2` Relational databases · Must
- [ ] `m04-3` NoSQL patterns · Should
- [ ] `m04-4` Object/blob storage · Must
- [ ] `m04-5` Caching · Must
- [ ] `m04-6` Transactions and isolation · Must
- [ ] `m04-7` Replication · Should
- [ ] `m04-8` Partitioning/sharding · Conditional
- [ ] `m04-9` Schema versioning · Must
- [ ] `m04-10` Data migrations · Must
- [ ] `m04-11` Data integrity · Must
- [ ] `m04-12` Data retention · Must
- [ ] `m04-13` Data deletion · Must
- [ ] `m04-14` Data export · Should
- [ ] `m04-15` Database backup and restore · Must

## 05 · Application Engineering

[14 topics](../../src/matrix/01.json)

- [ ] `m05-1` Code organization · Must
- [ ] `m05-2` Error handling · Must
- [ ] `m05-3` Input validation · Must
- [ ] `m05-4` Output encoding · Must
- [ ] `m05-5` Configuration management · Must
- [ ] `m05-6` Feature flags · Should
- [ ] `m05-7` Idempotency · Must
- [ ] `m05-8` Concurrency · Must
- [ ] `m05-9` Background jobs · Must
- [ ] `m05-10` File handling · Must
- [ ] `m05-11` Time and date handling · Must
- [ ] `m05-12` Internationalization · Should
- [ ] `m05-13` Accessibility · Must
- [ ] `m05-14` Backward compatibility · Must

## 06 · API & Integration Engineering

[14 topics](../../src/matrix/01.json)

- [ ] `m06-1` API styles · Must
- [ ] `m06-2` API specification · Must
- [ ] `m06-3` API authentication · Must
- [ ] `m06-4` API authorization · Must
- [ ] `m06-5` API versioning · Must
- [ ] `m06-6` Rate limiting · Must
- [ ] `m06-7` Pagination · Must
- [ ] `m06-8` Idempotency keys · Should
- [ ] `m06-9` Timeouts · Must
- [ ] `m06-10` Retry policy · Must
- [ ] `m06-11` Webhook security · Must
- [ ] `m06-12` Third-party failure handling · Must
- [ ] `m06-13` Contract testing · Should
- [ ] `m06-14` Integration ownership · Should

## 07 · Security Foundations

[12 topics](../../src/matrix/07.json)

- [ ] `m07-1` Threat modeling · Must
- [ ] `m07-2` Attack-surface inventory · Must
- [ ] `m07-3` Least privilege · Must
- [ ] `m07-4` Defense in depth · Must
- [ ] `m07-5` Secure by design · Must
- [ ] `m07-6` Secure defaults · Must
- [ ] `m07-7` Fail-safe behavior · Must
- [ ] `m07-8` Zero trust principles · Should
- [ ] `m07-9` Security boundaries · Must
- [ ] `m07-10` Security architecture review · Should
- [ ] `m07-11` Security exceptions · Must
- [ ] `m07-12` Security logging · Must

## 08 · Application & Web Security

[13 topics](../../src/matrix/07.json)

- [ ] `m08-1` Injection · Must
- [ ] `m08-2` XSS · Must
- [ ] `m08-3` CSRF · Must
- [ ] `m08-4` SSRF · Must
- [ ] `m08-5` Path traversal · Must
- [ ] `m08-6` Unsafe file uploads · Must
- [ ] `m08-7` Deserialization · Must
- [ ] `m08-8` Authentication attacks · Must
- [ ] `m08-9` Authorization flaws · Must
- [ ] `m08-10` Security headers · Should
- [ ] `m08-11` Content security policy · Should
- [ ] `m08-12` Request limits · Must
- [ ] `m08-13` Dependency vulnerabilities · Must

## 09 · Identity, Authentication & Authorization

[16 topics](../../src/matrix/07.json)

- [ ] `m09-1` Authentication architecture · Must
- [ ] `m09-2` Password security · Must
- [ ] `m09-3` MFA · Must
- [ ] `m09-4` Passkeys/WebAuthn · Should
- [ ] `m09-5` OAuth 2.x · Must
- [ ] `m09-6` OIDC · Must
- [ ] `m09-7` SAML · Conditional
- [ ] `m09-8` LDAP/Active Directory · Conditional
- [ ] `m09-9` SCIM provisioning · Conditional
- [ ] `m09-10` RBAC · Must
- [ ] `m09-11` ABAC · Conditional
- [ ] `m09-12` Resource-level authorization · Must
- [ ] `m09-13` Service identities · Must
- [ ] `m09-14` Session management · Must
- [ ] `m09-15` Break-glass access · Should
- [ ] `m09-16` Access reviews · Should

## 10 · Secrets, Keys & Cryptography

[13 topics](../../src/matrix/07.json)

- [ ] `m10-1` Secret classification · Must
- [ ] `m10-2` Secret storage · Must
- [ ] `m10-3` Secret rotation · Must
- [ ] `m10-4` Secret revocation · Must
- [ ] `m10-5` Secret scanning · Must
- [ ] `m10-6` Encryption at rest · Must
- [ ] `m10-7` Encryption in transit · Must
- [ ] `m10-8` Hashing · Must
- [ ] `m10-9` Digital signatures · Must
- [ ] `m10-10` PKI and certificates · Should
- [ ] `m10-11` Key management · Must
- [ ] `m10-12` HSM/KMS · Conditional
- [ ] `m10-13` Cryptographic agility · Should

## 11 · Repository & Development Governance

[11 topics](../../src/matrix/07.json)

- [ ] `m11-1` Branch protection · Must
- [ ] `m11-2` Pull requests · Must
- [ ] `m11-3` CODEOWNERS · Must
- [ ] `m11-4` Commit/tag signing · Should
- [ ] `m11-5` Issue tracking · Must
- [ ] `m11-6` Change traceability · Must
- [ ] `m11-7` Developer account MFA · Must
- [ ] `m11-8` Repository permissions · Must
- [ ] `m11-9` Repository backups · Should
- [ ] `m11-10` Engineering RFCs · Should
- [ ] `m11-11` Technical debt register · Should

## 12 · CI/CD & Build Engineering

[15 topics](../../src/matrix/07.json)

- [ ] `m12-1` Automated CI · Must
- [ ] `m12-2` Build isolation · Must
- [ ] `m12-3` Reproducible builds · Should
- [ ] `m12-4` Dependency pinning · Must
- [ ] `m12-5` Artifact repository · Must
- [ ] `m12-6` Artifact signing · Must
- [ ] `m12-7` Build provenance · Should
- [ ] `m12-8` SBOM generation · Must
- [ ] `m12-9` SAST · Should
- [ ] `m12-10` DAST · Conditional
- [ ] `m12-11` Secret scanning · Must
- [ ] `m12-12` Container scanning · Must
- [ ] `m12-13` License scanning · Should
- [ ] `m12-14` CI permission boundaries · Must
- [ ] `m12-15` Release approvals · Must

## 13 · Software Supply Chain

[10 topics](../../src/matrix/13.json)

- [ ] `m13-1` Dependency inventory · Must
- [ ] `m13-2` Dependency update strategy · Must
- [ ] `m13-3` CVE monitoring · Must
- [ ] `m13-4` Malicious package defense · Must
- [ ] `m13-5` Trusted registries · Must
- [ ] `m13-6` Package provenance · Should
- [ ] `m13-7` Vendoring/mirroring · Conditional
- [ ] `m13-8` SBOM formats · Should
- [ ] `m13-9` Supply-chain threat modeling · Must
- [ ] `m13-10` Build isolation · Must

## 14 · Containers, OS & Infrastructure Security

[13 topics](../../src/matrix/13.json)

- [ ] `m14-1` Minimal container images · Must
- [ ] `m14-2` Non-root containers · Must
- [ ] `m14-3` Read-only filesystems · Should
- [ ] `m14-4` Resource limits · Must
- [ ] `m14-5` Network segmentation · Must
- [ ] `m14-6` Container image signing · Should
- [ ] `m14-7` Docker hardening · Must
- [ ] `m14-8` Kubernetes security · Conditional
- [ ] `m14-9` Host hardening · Must
- [ ] `m14-10` Infrastructure as Code · Should
- [ ] `m14-11` Infrastructure drift detection · Should
- [ ] `m14-12` Cloud IAM · Conditional
- [ ] `m14-13` Network firewalling · Must

## 15 · Configuration & Environment Management

[10 topics](../../src/matrix/13.json)

- [ ] `m15-1` Configuration schema · Must
- [ ] `m15-2` Environment separation · Must
- [ ] `m15-3` Configuration precedence · Must
- [ ] `m15-4` Immutable infrastructure configuration · Should
- [ ] `m15-5` Customer-editable configuration · Must
- [ ] `m15-6` Product-controlled configuration · Must
- [ ] `m15-7` Runtime validation · Must
- [ ] `m15-8` Configuration migration · Should
- [ ] `m15-9` Configuration audit · Should
- [ ] `m15-10` Secrets vs configuration · Must

## 16 · Testing & Quality Engineering

[18 topics](../../src/matrix/13.json)

- [ ] `m16-1` Unit testing · Must
- [ ] `m16-2` Integration testing · Must
- [ ] `m16-3` Contract testing · Should
- [ ] `m16-4` End-to-end testing · Must
- [ ] `m16-5` Regression testing · Must
- [ ] `m16-6` Security testing · Must
- [ ] `m16-7` Performance testing · Should
- [ ] `m16-8` Load testing · Should
- [ ] `m16-9` Stress testing · Conditional
- [ ] `m16-10` Soak testing · Conditional
- [ ] `m16-11` Chaos testing · Conditional
- [ ] `m16-12` Migration testing · Must
- [ ] `m16-13` Upgrade testing · Must
- [ ] `m16-14` Rollback testing · Must
- [ ] `m16-15` Installation testing · Must
- [ ] `m16-16` Backup/restore testing · Must
- [ ] `m16-17` Compatibility testing · Must
- [ ] `m16-18` Accessibility testing · Must

## 17 · Performance, Capacity & Scalability

[11 topics](../../src/matrix/13.json)

- [ ] `m17-1` Performance budgets · Should
- [ ] `m17-2` Latency percentiles · Must
- [ ] `m17-3` Throughput · Must
- [ ] `m17-4` Capacity planning · Must
- [ ] `m17-5` Vertical scaling · Must
- [ ] `m17-6` Horizontal scaling · Must
- [ ] `m17-7` Database performance · Must
- [ ] `m17-8` Memory behavior · Must
- [ ] `m17-9` Load shedding · Should
- [ ] `m17-10` Backpressure · Must
- [ ] `m17-11` Performance regression detection · Should

## 18 · Reliability & Distributed Systems

[14 topics](../../src/matrix/13.json)

- [ ] `m18-1` Timeouts · Must
- [ ] `m18-2` Retries · Must
- [ ] `m18-3` Circuit breakers · Should
- [ ] `m18-4` Bulkheads · Should
- [ ] `m18-5` Graceful degradation · Must
- [ ] `m18-6` Idempotency · Must
- [ ] `m18-7` Queue durability · Must
- [ ] `m18-8` Dead-letter queues · Should
- [ ] `m18-9` Backpressure · Must
- [ ] `m18-10` Distributed locks · Conditional
- [ ] `m18-11` Clock skew · Must
- [ ] `m18-12` Network partitions · Must
- [ ] `m18-13` Split brain · Conditional
- [ ] `m18-14` Cascading failure · Must

## 19 · Observability & Operations

[12 topics](../../src/matrix/13.json)

- [ ] `m19-1` Structured logging · Must
- [ ] `m19-2` Metrics · Must
- [ ] `m19-3` Distributed tracing · Should
- [ ] `m19-4` Correlation IDs · Must
- [ ] `m19-5` Health checks · Must
- [ ] `m19-6` Dashboards · Must
- [ ] `m19-7` Alerting · Must
- [ ] `m19-8` Audit logs · Must
- [ ] `m19-9` Log retention · Must
- [ ] `m19-10` Sensitive-data redaction · Must
- [ ] `m19-11` OpenTelemetry · Should
- [ ] `m19-12` Operational runbooks · Must

## 20 · SRE, SLOs & Incident Management

[11 topics](../../src/matrix/13.json)

- [ ] `m20-1` SLI · Must
- [ ] `m20-2` SLO · Must
- [ ] `m20-3` SLA · Must
- [ ] `m20-4` Error budgets · Should
- [ ] `m20-5` On-call · Conditional
- [ ] `m20-6` Incident severity · Must
- [ ] `m20-7` Incident commander · Should
- [ ] `m20-8` Incident communications · Must
- [ ] `m20-9` Root-cause analysis · Must
- [ ] `m20-10` Postmortems · Must
- [ ] `m20-11` Toil reduction · Should

## 21 · Backup, Disaster Recovery & Business Continuity

[11 topics](../../src/matrix/13.json)

- [ ] `m21-1` Backup strategy · Must
- [ ] `m21-2` RPO · Must
- [ ] `m21-3` RTO · Must
- [ ] `m21-4` Restore testing · Must
- [ ] `m21-5` Off-site backups · Must
- [ ] `m21-6` Immutable backups · Should
- [ ] `m21-7` Encryption of backups · Must
- [ ] `m21-8` Disaster recovery runbooks · Must
- [ ] `m21-9` Failover · Conditional
- [ ] `m21-10` Business continuity · Must
- [ ] `m21-11` Regional disaster planning · Conditional

## 22 · Release, Versioning & Change Management

[11 topics](../../src/matrix/13.json)

- [ ] `m22-1` Semantic versioning · Should
- [ ] `m22-2` Release branches · Conditional
- [ ] `m22-3` Release notes · Must
- [ ] `m22-4` Deprecation policy · Must
- [ ] `m22-5` EOL policy · Must
- [ ] `m22-6` Feature flags · Should
- [ ] `m22-7` Canary releases · Conditional
- [ ] `m22-8` Blue/green deployment · Conditional
- [ ] `m22-9` Rolling deployments · Conditional
- [ ] `m22-10` Change approval · Must
- [ ] `m22-11` Emergency changes · Must

## 23 · Automatic Updates & On-Premise Lifecycle

[16 topics](../../src/matrix/13.json)

- [ ] `m23-1` Update agent · Conditional
- [ ] `m23-2` Signed update packages · Must
- [ ] `m23-3` Release manifests · Must
- [ ] `m23-4` Artifact hashes · Must
- [ ] `m23-5` Update channels · Should
- [ ] `m23-6` Staged downloads · Should
- [ ] `m23-7` Customer approval modes · Must
- [ ] `m23-8` Maintenance windows · Should
- [ ] `m23-9` Database migration during upgrade · Must
- [ ] `m23-10` Post-update health checks · Must
- [ ] `m23-11` Automatic rollback · Must
- [ ] `m23-12` Downgrade protection · Must
- [ ] `m23-13` Release revocation · Should
- [ ] `m23-14` Offline/air-gapped updates · Conditional
- [ ] `m23-15` Update-server outage behavior · Must
- [ ] `m23-16` Update audit trail · Must

## 24 · Licensing, Entitlements & Activation

[13 topics](../../src/matrix/24.json)

- [ ] `m24-1` License models · Must
- [ ] `m24-2` Entitlements · Must
- [ ] `m24-3` Feature gating · Must
- [ ] `m24-4` Activation · Conditional
- [ ] `m24-5` License signing · Must
- [ ] `m24-6` License server · Conditional
- [ ] `m24-7` Offline licensing · Conditional
- [ ] `m24-8` Grace periods · Must
- [ ] `m24-9` License revocation · Conditional
- [ ] `m24-10` Maintenance/update rights · Must
- [ ] `m24-11` License outage behavior · Must
- [ ] `m24-12` Clock tampering · Conditional
- [ ] `m24-13` License audit · Should

## 25 · Intellectual Property & Code Protection

[10 topics](../../src/matrix/24.json)

- [ ] `m25-1` Source distribution policy · Must
- [ ] `m25-2` Binary distribution · Conditional
- [ ] `m25-3` Code signing · Must
- [ ] `m25-4` Obfuscation · Optional
- [ ] `m25-5` Server-side IP placement · Must
- [ ] `m25-6` Tamper detection · Conditional
- [ ] `m25-7` Watermarking/fingerprinting · Optional
- [ ] `m25-8` Employee IP ownership · Must
- [ ] `m25-9` Contractor IP ownership · Must
- [ ] `m25-10` Reverse-engineering threat model · Must

## 26 · Privacy & Data Governance

[11 topics](../../src/matrix/24.json)

- [ ] `m26-1` Data inventory · Must
- [ ] `m26-2` Data classification · Must
- [ ] `m26-3` Data minimization · Must
- [ ] `m26-4` Purpose limitation · Must
- [ ] `m26-5` Retention policy · Must
- [ ] `m26-6` Deletion workflows · Must
- [ ] `m26-7` Data export · Should
- [ ] `m26-8` Data residency · Conditional
- [ ] `m26-9` Data processing records · Conditional
- [ ] `m26-10` Privacy by design · Must
- [ ] `m26-11` Privacy incident response · Must

## 27 · Compliance & Control Frameworks

[13 topics](../../src/matrix/24.json)

- [ ] `m27-1` Control mapping · Must
- [ ] `m27-2` ISO/IEC 27001 · Conditional
- [ ] `m27-3` SOC 2 · Conditional
- [ ] `m27-4` NIST CSF/SSDF · Should
- [ ] `m27-5` CIS Benchmarks · Should
- [ ] `m27-6` OWASP guidance · Must
- [ ] `m27-7` PCI DSS · Conditional
- [ ] `m27-8` HIPAA · Conditional
- [ ] `m27-9` GDPR · Conditional
- [ ] `m27-10` India DPDP framework · Conditional
- [ ] `m27-11` FedRAMP · Conditional
- [ ] `m27-12` Evidence collection · Must
- [ ] `m27-13` Risk acceptance · Must

## 28 · Customer & Enterprise Administration

[12 topics](../../src/matrix/24.json)

- [ ] `m28-1` Admin console · Must
- [ ] `m28-2` Role management · Must
- [ ] `m28-3` User lifecycle · Must
- [ ] `m28-4` Tenant administration · Conditional
- [ ] `m28-5` Audit viewer · Must
- [ ] `m28-6` Diagnostics · Must
- [ ] `m28-7` Health status · Must
- [ ] `m28-8` Configuration UI · Should
- [ ] `m28-9` Backup management · Conditional
- [ ] `m28-10` Update management · Conditional
- [ ] `m28-11` License management · Conditional
- [ ] `m28-12` Support bundle · Should

## 29 · Multi-Tenancy & Isolation

[10 topics](../../src/matrix/24.json)

- [ ] `m29-1` Tenant isolation model · Must
- [ ] `m29-2` Tenant-aware authorization · Must
- [ ] `m29-3` Tenant-aware caching · Must
- [ ] `m29-4` Tenant-aware queues · Must
- [ ] `m29-5` Tenant-aware storage · Must
- [ ] `m29-6` Cross-tenant testing · Must
- [ ] `m29-7` Tenant provisioning · Must
- [ ] `m29-8` Tenant deletion · Must
- [ ] `m29-9` Tenant migration · Conditional
- [ ] `m29-10` Noisy-neighbor controls · Should

## 30 · Customer Support, SLA & Service Operations

[10 topics](../../src/matrix/24.json)

- [ ] `m30-1` Support tiers · Should
- [ ] `m30-2` Severity definitions · Must
- [ ] `m30-3` SLA/SLO alignment · Must
- [ ] `m30-4` Escalation process · Must
- [ ] `m30-5` Maintenance communication · Must
- [ ] `m30-6` Knowledge base · Should
- [ ] `m30-7` Troubleshooting guides · Must
- [ ] `m30-8` Secure remote support · Conditional
- [ ] `m30-9` Customer incident communication · Must
- [ ] `m30-10` Support data handling · Must

## 31 · Documentation & Knowledge Management

[13 topics](../../src/matrix/24.json)

- [ ] `m31-1` README · Must
- [ ] `m31-2` Developer guide · Must
- [ ] `m31-3` Architecture documentation · Must
- [ ] `m31-4` API documentation · Must
- [ ] `m31-5` Deployment documentation · Must
- [ ] `m31-6` Operations runbooks · Must
- [ ] `m31-7` Security documentation · Must
- [ ] `m31-8` Disaster recovery runbook · Must
- [ ] `m31-9` Upgrade guide · Must
- [ ] `m31-10` Administrator guide · Must
- [ ] `m31-11` Customer/user documentation · Must
- [ ] `m31-12` Decision records · Must
- [ ] `m31-13` Documentation ownership · Should

## 32 · Governance, Ownership & Decision Making

[9 topics](../../src/matrix/24.json)

- [ ] `m32-1` Ownership matrix · Must
- [ ] `m32-2` RACI · Should
- [ ] `m32-3` Approval roles · Must
- [ ] `m32-4` Separation of duties · Must
- [ ] `m32-5` Change management · Must
- [ ] `m32-6` Exception management · Must
- [ ] `m32-7` Policy lifecycle · Should
- [ ] `m32-8` Risk register · Must
- [ ] `m32-9` Auditability · Must

## 33 · Internal Company Security

[10 topics](../../src/matrix/24.json)

- [ ] `m33-1` Employee onboarding · Must
- [ ] `m33-2` Employee offboarding · Must
- [ ] `m33-3` Privileged access management · Must
- [ ] `m33-4` MFA · Must
- [ ] `m33-5` Password manager · Must
- [ ] `m33-6` Endpoint security · Must
- [ ] `m33-7` Cloud access reviews · Must
- [ ] `m33-8` Production access reviews · Must
- [ ] `m33-9` Vendor risk management · Should
- [ ] `m33-10` Security training · Should

## 34 · Incident Response & Security Operations

[11 topics](../../src/matrix/24.json)

- [ ] `m34-1` Incident response plan · Must
- [ ] `m34-2` Security incident classification · Must
- [ ] `m34-3` Detection · Must
- [ ] `m34-4` Triage · Must
- [ ] `m34-5` Containment · Must
- [ ] `m34-6` Eradication · Must
- [ ] `m34-7` Recovery · Must
- [ ] `m34-8` Evidence preservation · Must
- [ ] `m34-9` Customer notification · Conditional
- [ ] `m34-10` Security postmortem · Must
- [ ] `m34-11` Vulnerability disclosure · Should

## 35 · Vulnerability Management & Penetration Testing

[11 topics](../../src/matrix/35.json)

- [ ] `m35-1` Vulnerability scanning · Must
- [ ] `m35-2` SAST · Should
- [ ] `m35-3` DAST · Conditional
- [ ] `m35-4` Dependency scanning · Must
- [ ] `m35-5` Container scanning · Must
- [ ] `m35-6` Penetration testing · Conditional
- [ ] `m35-7` Red teaming · Conditional
- [ ] `m35-8` Severity classification · Must
- [ ] `m35-9` Remediation SLAs · Must
- [ ] `m35-10` Risk exceptions · Must
- [ ] `m35-11` Security advisories · Should

## 36 · Legal, Contracts & Commercial Controls

[13 topics](../../src/matrix/35.json)

- [ ] `m36-1` EULA/license agreement · Must
- [ ] `m36-2` Subscription agreement · Conditional
- [ ] `m36-3` Enterprise agreement · Conditional
- [ ] `m36-4` SLA · Conditional
- [ ] `m36-5` DPA · Conditional
- [ ] `m36-6` Privacy policy · Must
- [ ] `m36-7` IP ownership · Must
- [ ] `m36-8` Confidentiality · Must
- [ ] `m36-9` Warranty limitations · Conditional
- [ ] `m36-10` Liability limitations · Conditional
- [ ] `m36-11` Support terms · Must
- [ ] `m36-12` Maintenance/update rights · Must
- [ ] `m36-13` Termination/offboarding · Must

## 37 · Technical Economics & FinOps

[8 topics](../../src/matrix/35.json)

- [ ] `m37-1` Total cost of ownership · Must
- [ ] `m37-2` Cloud cost management · Conditional
- [ ] `m37-3` Unit economics · Must
- [ ] `m37-4` Capacity economics · Should
- [ ] `m37-5` Build-vs-buy economics · Must
- [ ] `m37-6` Technical debt economics · Should
- [ ] `m37-7` Support economics · Must
- [ ] `m37-8` On-prem deployment economics · Conditional

## 38 · Technical Debt, Legacy & Modernization

[9 topics](../../src/matrix/35.json)

- [ ] `m38-1` Technical debt classification · Must
- [ ] `m38-2` Debt register · Should
- [ ] `m38-3` Refactoring strategy · Must
- [ ] `m38-4` Legacy assessment · Must
- [ ] `m38-5` Strangler pattern · Should
- [ ] `m38-6` Compatibility layers · Should
- [ ] `m38-7` Rewrite decision framework · Must
- [ ] `m38-8` Legacy dependency isolation · Should
- [ ] `m38-9` Modernization roadmap · Should

## 39 · Migration, Portability & Vendor Exit

[10 topics](../../src/matrix/35.json)

- [ ] `m39-1` Data export · Must
- [ ] `m39-2` Import workflows · Should
- [ ] `m39-3` Cloud migration · Conditional
- [ ] `m39-4` On-prem migration · Conditional
- [ ] `m39-5` Vendor lock-in analysis · Should
- [ ] `m39-6` Portability architecture · Should
- [ ] `m39-7` Migration rehearsal · Must
- [ ] `m39-8` Rollback plan · Must
- [ ] `m39-9` Cutover strategy · Must
- [ ] `m39-10` Data reconciliation · Must

## 40 · End-of-Life & Product Retirement

[9 topics](../../src/matrix/35.json)

- [ ] `m40-1` Version EOL policy · Must
- [ ] `m40-2` Dependency EOL monitoring · Must
- [ ] `m40-3` Security support window · Must
- [ ] `m40-4` Customer migration plan · Must
- [ ] `m40-5` Data export before retirement · Must
- [ ] `m40-6` Decommissioning · Must
- [ ] `m40-7` License termination · Conditional
- [ ] `m40-8` Archive strategy · Should
- [ ] `m40-9` EOL communications · Must

## 41 · AI & Agentic Systems

[13 topics](../../src/matrix/35.json)

- [ ] `m41-1` Model threat modeling · Must
- [ ] `m41-2` Prompt injection · Must
- [ ] `m41-3` Data leakage · Must
- [ ] `m41-4` Tool authorization · Must
- [ ] `m41-5` Human approval · Conditional
- [ ] `m41-6` RAG security · Must
- [ ] `m41-7` Model/version management · Must
- [ ] `m41-8` Evaluation · Must
- [ ] `m41-9` AI observability · Should
- [ ] `m41-10` Provider failure · Must
- [ ] `m41-11` AI cost controls · Must
- [ ] `m41-12` Agent sandboxing · Conditional
- [ ] `m41-13` AI supply chain · Must

## 42 · Desktop & Mobile Software

[10 topics](../../src/matrix/35.json)

- [ ] `m42-1` Installer security · Must
- [ ] `m42-2` Auto-update security · Must
- [ ] `m42-3` Local data protection · Must
- [ ] `m42-4` OS permissions · Must
- [ ] `m42-5` Secure local storage · Must
- [ ] `m42-6` Offline behavior · Must
- [ ] `m42-7` Client/server compatibility · Must
- [ ] `m42-8` Crash reporting privacy · Must
- [ ] `m42-9` Platform signing · Conditional
- [ ] `m42-10` Local tamper model · Must

## 43 · Embedded, Edge & Industrial Software

[9 topics](../../src/matrix/35.json)

- [ ] `m43-1` Hardware threat modeling · Must
- [ ] `m43-2` Secure boot · Conditional
- [ ] `m43-3` Firmware signing · Must
- [ ] `m43-4` OTA update security · Must
- [ ] `m43-5` Offline operation · Must
- [ ] `m43-6` Resource constraints · Must
- [ ] `m43-7` Physical tampering · Conditional
- [ ] `m43-8` Safety boundaries · Conditional
- [ ] `m43-9` Telemetry resilience · Should

## 44 · Enterprise Integrations & Identity Ecosystems

[10 topics](../../src/matrix/35.json)

- [ ] `m44-1` Enterprise SSO · Conditional
- [ ] `m44-2` Directory integration · Conditional
- [ ] `m44-3` SCIM · Conditional
- [ ] `m44-4` SIEM integration · Conditional
- [ ] `m44-5` SMTP/email integration · Conditional
- [ ] `m44-6` Proxy support · Conditional
- [ ] `m44-7` Private registry · Conditional
- [ ] `m44-8` Webhook/event integration · Should
- [ ] `m44-9` Enterprise API quotas · Conditional
- [ ] `m44-10` Custom domains/certificates · Conditional

## 45 · Architecture & Security Anti-Patterns

[15 topics](../../src/matrix/35.json)

- [ ] `m45-1` Security by obscurity · Must
- [ ] `m45-2` Client-side authorization · Must
- [ ] `m45-3` Secrets in frontend · Must
- [ ] `m45-4` Secrets in Git · Must
- [ ] `m45-5` Hard-coded admin accounts · Must
- [ ] `m45-6` Infinite retries · Must
- [ ] `m45-7` No timeouts · Must
- [ ] `m45-8` Manual production fixes · Must
- [ ] `m45-9` Shared accounts · Must
- [ ] `m45-10` Unreviewed dependency addition · Must
- [ ] `m45-11` Untested backups · Must
- [ ] `m45-12` Direct DB production edits · Must
- [ ] `m45-13` Unsigned updates · Must
- [ ] `m45-14` Customer-editable trust roots · Must
- [ ] `m45-15` Over-centralized services · Should

## 46 · Universal Decision Frameworks

[14 topics](../../src/matrix/35.json)

- [ ] `m46-1` Applicability analysis · Must
- [ ] `m46-2` Risk-based prioritization · Must
- [ ] `m46-3` Must/Should/Conditional/Optional classification · Must
- [ ] `m46-4` Threat → control mapping · Must
- [ ] `m46-5` Requirement → evidence mapping · Must
- [ ] `m46-6` Policy → mechanism → automation · Must
- [ ] `m46-7` Defense-in-depth analysis · Must
- [ ] `m46-8` Blast-radius analysis · Must
- [ ] `m46-9` Failure-mode analysis · Must
- [ ] `m46-10` Cost-benefit analysis · Must
- [ ] `m46-11` Reversibility analysis · Should
- [ ] `m46-12` Maturity assessment · Must
- [ ] `m46-13` Control ownership · Must
- [ ] `m46-14` Continuous review · Must
