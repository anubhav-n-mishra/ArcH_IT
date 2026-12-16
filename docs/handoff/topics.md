# Universal 46 topic checklist

Checked items record the lesson review and automated interaction checks described in the [verification report](verification.md). Practice progress in the app is separate. Each domain links to its complete lessons and original catalog. See the [implementation brief](README.md) for the acceptance criteria.

The [baseline catalog](https://github.com/anubhav-n-mishra/ArcH_IT/tree/5e61aec73da004116abd90a5a5c5af4089c2b007/src/matrix) has 545 IDs in 46 domains. Preserve the ID, title, priority and domain of each entry. Repeated titles cover different decisions. Use the ID in the route, for example `#/matrix/m01-1`.

## 01 · Software & Product Fundamentals

[10 topics](../../src/cases/01.txt) · [Catalog](../../src/matrix/01.json)

- [x] `m01-1` Software development lifecycle · Must
- [x] `m01-2` Product lifecycle · Must
- [x] `m01-3` Software product types · Must
- [x] `m01-4` Business models · Must
- [x] `m01-5` Build vs buy vs partner · Should
- [x] `m01-6` Technical vs business requirements · Must
- [x] `m01-7` Non-functional requirements · Must
- [x] `m01-8` Quality attributes and trade-offs · Must
- [x] `m01-9` Product assumptions · Should
- [x] `m01-10` Definition of done · Must

## 02 · Requirements Engineering

[10 topics](../../src/cases/02.txt) · [Catalog](../../src/matrix/01.json)

- [x] `m02-1` Functional requirements · Must
- [x] `m02-2` Non-functional requirements · Must
- [x] `m02-3` Acceptance criteria · Must
- [x] `m02-4` User stories and use cases · Should
- [x] `m02-5` Abuse cases · Should
- [x] `m02-6` Requirements traceability · Should
- [x] `m02-7` Requirements prioritization · Must
- [x] `m02-8` Requirements change control · Must
- [x] `m02-9` Compatibility requirements · Should
- [x] `m02-10` Regulatory/customer requirements · Conditional

## 03 · Architecture & System Design

[12 topics](../../src/cases/03.txt) · [Catalog](../../src/matrix/01.json)

- [x] `m03-1` Architecture styles · Must
- [x] `m03-2` Separation of concerns · Must
- [x] `m03-3` Coupling and cohesion · Must
- [x] `m03-4` C4/context/container/component modeling · Should
- [x] `m03-5` Data-flow diagrams · Must
- [x] `m03-6` Trust-boundary diagrams · Must
- [x] `m03-7` Deployment architecture · Must
- [x] `m03-8` Failure-domain design · Must
- [x] `m03-9` Architecture Decision Records · Must
- [x] `m03-10` Architecture review · Should
- [x] `m03-11` Capacity assumptions · Should
- [x] `m03-12` Architecture fitness functions · Optional

## 04 · Data Architecture & Storage

[15 topics](../../src/cases/04.txt) · [Catalog](../../src/matrix/01.json)

- [x] `m04-1` Data modeling · Must
- [x] `m04-2` Relational databases · Must
- [x] `m04-3` NoSQL patterns · Should
- [x] `m04-4` Object/blob storage · Must
- [x] `m04-5` Caching · Must
- [x] `m04-6` Transactions and isolation · Must
- [x] `m04-7` Replication · Should
- [x] `m04-8` Partitioning/sharding · Conditional
- [x] `m04-9` Schema versioning · Must
- [x] `m04-10` Data migrations · Must
- [x] `m04-11` Data integrity · Must
- [x] `m04-12` Data retention · Must
- [x] `m04-13` Data deletion · Must
- [x] `m04-14` Data export · Should
- [x] `m04-15` Database backup and restore · Must

## 05 · Application Engineering

[14 topics](../../src/cases/05.txt) · [Catalog](../../src/matrix/01.json)

- [x] `m05-1` Code organization · Must
- [x] `m05-2` Error handling · Must
- [x] `m05-3` Input validation · Must
- [x] `m05-4` Output encoding · Must
- [x] `m05-5` Configuration management · Must
- [x] `m05-6` Feature flags · Should
- [x] `m05-7` Idempotency · Must
- [x] `m05-8` Concurrency · Must
- [x] `m05-9` Background jobs · Must
- [x] `m05-10` File handling · Must
- [x] `m05-11` Time and date handling · Must
- [x] `m05-12` Internationalization · Should
- [x] `m05-13` Accessibility · Must
- [x] `m05-14` Backward compatibility · Must

## 06 · API & Integration Engineering

[14 topics](../../src/cases/06.txt) · [Catalog](../../src/matrix/01.json)

- [x] `m06-1` API styles · Must
- [x] `m06-2` API specification · Must
- [x] `m06-3` API authentication · Must
- [x] `m06-4` API authorization · Must
- [x] `m06-5` API versioning · Must
- [x] `m06-6` Rate limiting · Must
- [x] `m06-7` Pagination · Must
- [x] `m06-8` Idempotency keys · Should
- [x] `m06-9` Timeouts · Must
- [x] `m06-10` Retry policy · Must
- [x] `m06-11` Webhook security · Must
- [x] `m06-12` Third-party failure handling · Must
- [x] `m06-13` Contract testing · Should
- [x] `m06-14` Integration ownership · Should

## 07 · Security Foundations

[12 topics](../../src/cases/07.txt) · [Catalog](../../src/matrix/07.json)

- [x] `m07-1` Threat modeling · Must
- [x] `m07-2` Attack-surface inventory · Must
- [x] `m07-3` Least privilege · Must
- [x] `m07-4` Defense in depth · Must
- [x] `m07-5` Secure by design · Must
- [x] `m07-6` Secure defaults · Must
- [x] `m07-7` Fail-safe behavior · Must
- [x] `m07-8` Zero trust principles · Should
- [x] `m07-9` Security boundaries · Must
- [x] `m07-10` Security architecture review · Should
- [x] `m07-11` Security exceptions · Must
- [x] `m07-12` Security logging · Must

## 08 · Application & Web Security

[13 topics](../../src/cases/08.txt) · [Catalog](../../src/matrix/07.json)

- [x] `m08-1` Injection · Must
- [x] `m08-2` XSS · Must
- [x] `m08-3` CSRF · Must
- [x] `m08-4` SSRF · Must
- [x] `m08-5` Path traversal · Must
- [x] `m08-6` Unsafe file uploads · Must
- [x] `m08-7` Deserialization · Must
- [x] `m08-8` Authentication attacks · Must
- [x] `m08-9` Authorization flaws · Must
- [x] `m08-10` Security headers · Should
- [x] `m08-11` Content security policy · Should
- [x] `m08-12` Request limits · Must
- [x] `m08-13` Dependency vulnerabilities · Must

## 09 · Identity, Authentication & Authorization

[16 topics](../../src/cases/09.txt) · [Catalog](../../src/matrix/07.json)

- [x] `m09-1` Authentication architecture · Must
- [x] `m09-2` Password security · Must
- [x] `m09-3` MFA · Must
- [x] `m09-4` Passkeys/WebAuthn · Should
- [x] `m09-5` OAuth 2.x · Must
- [x] `m09-6` OIDC · Must
- [x] `m09-7` SAML · Conditional
- [x] `m09-8` LDAP/Active Directory · Conditional
- [x] `m09-9` SCIM provisioning · Conditional
- [x] `m09-10` RBAC · Must
- [x] `m09-11` ABAC · Conditional
- [x] `m09-12` Resource-level authorization · Must
- [x] `m09-13` Service identities · Must
- [x] `m09-14` Session management · Must
- [x] `m09-15` Break-glass access · Should
- [x] `m09-16` Access reviews · Should

## 10 · Secrets, Keys & Cryptography

[13 topics](../../src/cases/10.txt) · [Catalog](../../src/matrix/07.json)

- [x] `m10-1` Secret classification · Must
- [x] `m10-2` Secret storage · Must
- [x] `m10-3` Secret rotation · Must
- [x] `m10-4` Secret revocation · Must
- [x] `m10-5` Secret scanning · Must
- [x] `m10-6` Encryption at rest · Must
- [x] `m10-7` Encryption in transit · Must
- [x] `m10-8` Hashing · Must
- [x] `m10-9` Digital signatures · Must
- [x] `m10-10` PKI and certificates · Should
- [x] `m10-11` Key management · Must
- [x] `m10-12` HSM/KMS · Conditional
- [x] `m10-13` Cryptographic agility · Should

## 11 · Repository & Development Governance

[11 topics](../../src/cases/11.txt) · [Catalog](../../src/matrix/07.json)

- [x] `m11-1` Branch protection · Must
- [x] `m11-2` Pull requests · Must
- [x] `m11-3` CODEOWNERS · Must
- [x] `m11-4` Commit/tag signing · Should
- [x] `m11-5` Issue tracking · Must
- [x] `m11-6` Change traceability · Must
- [x] `m11-7` Developer account MFA · Must
- [x] `m11-8` Repository permissions · Must
- [x] `m11-9` Repository backups · Should
- [x] `m11-10` Engineering RFCs · Should
- [x] `m11-11` Technical debt register · Should

## 12 · CI/CD & Build Engineering

[15 topics](../../src/cases/12.txt) · [Catalog](../../src/matrix/07.json)

- [x] `m12-1` Automated CI · Must
- [x] `m12-2` Build isolation · Must
- [x] `m12-3` Reproducible builds · Should
- [x] `m12-4` Dependency pinning · Must
- [x] `m12-5` Artifact repository · Must
- [x] `m12-6` Artifact signing · Must
- [x] `m12-7` Build provenance · Should
- [x] `m12-8` SBOM generation · Must
- [x] `m12-9` SAST · Should
- [x] `m12-10` DAST · Conditional
- [x] `m12-11` Secret scanning · Must
- [x] `m12-12` Container scanning · Must
- [x] `m12-13` License scanning · Should
- [x] `m12-14` CI permission boundaries · Must
- [x] `m12-15` Release approvals · Must

## 13 · Software Supply Chain

[10 topics](../../src/cases/13.txt) · [Catalog](../../src/matrix/13.json)

- [x] `m13-1` Dependency inventory · Must
- [x] `m13-2` Dependency update strategy · Must
- [x] `m13-3` CVE monitoring · Must
- [x] `m13-4` Malicious package defense · Must
- [x] `m13-5` Trusted registries · Must
- [x] `m13-6` Package provenance · Should
- [x] `m13-7` Vendoring/mirroring · Conditional
- [x] `m13-8` SBOM formats · Should
- [x] `m13-9` Supply-chain threat modeling · Must
- [x] `m13-10` Build isolation · Must

## 14 · Containers, OS & Infrastructure Security

[13 topics](../../src/cases/14.txt) · [Catalog](../../src/matrix/13.json)

- [x] `m14-1` Minimal container images · Must
- [x] `m14-2` Non-root containers · Must
- [x] `m14-3` Read-only filesystems · Should
- [x] `m14-4` Resource limits · Must
- [x] `m14-5` Network segmentation · Must
- [x] `m14-6` Container image signing · Should
- [x] `m14-7` Docker hardening · Must
- [x] `m14-8` Kubernetes security · Conditional
- [x] `m14-9` Host hardening · Must
- [x] `m14-10` Infrastructure as Code · Should
- [x] `m14-11` Infrastructure drift detection · Should
- [x] `m14-12` Cloud IAM · Conditional
- [x] `m14-13` Network firewalling · Must

## 15 · Configuration & Environment Management

[10 topics](../../src/cases/15.txt) · [Catalog](../../src/matrix/13.json)

- [x] `m15-1` Configuration schema · Must
- [x] `m15-2` Environment separation · Must
- [x] `m15-3` Configuration precedence · Must
- [x] `m15-4` Immutable infrastructure configuration · Should
- [x] `m15-5` Customer-editable configuration · Must
- [x] `m15-6` Product-controlled configuration · Must
- [x] `m15-7` Runtime validation · Must
- [x] `m15-8` Configuration migration · Should
- [x] `m15-9` Configuration audit · Should
- [x] `m15-10` Secrets vs configuration · Must

## 16 · Testing & Quality Engineering

[18 topics](../../src/cases/16.txt) · [Catalog](../../src/matrix/13.json)

- [x] `m16-1` Unit testing · Must
- [x] `m16-2` Integration testing · Must
- [x] `m16-3` Contract testing · Should
- [x] `m16-4` End-to-end testing · Must
- [x] `m16-5` Regression testing · Must
- [x] `m16-6` Security testing · Must
- [x] `m16-7` Performance testing · Should
- [x] `m16-8` Load testing · Should
- [x] `m16-9` Stress testing · Conditional
- [x] `m16-10` Soak testing · Conditional
- [x] `m16-11` Chaos testing · Conditional
- [x] `m16-12` Migration testing · Must
- [x] `m16-13` Upgrade testing · Must
- [x] `m16-14` Rollback testing · Must
- [x] `m16-15` Installation testing · Must
- [x] `m16-16` Backup/restore testing · Must
- [x] `m16-17` Compatibility testing · Must
- [x] `m16-18` Accessibility testing · Must

## 17 · Performance, Capacity & Scalability

[11 topics](../../src/cases/17.txt) · [Catalog](../../src/matrix/13.json)

- [x] `m17-1` Performance budgets · Should
- [x] `m17-2` Latency percentiles · Must
- [x] `m17-3` Throughput · Must
- [x] `m17-4` Capacity planning · Must
- [x] `m17-5` Vertical scaling · Must
- [x] `m17-6` Horizontal scaling · Must
- [x] `m17-7` Database performance · Must
- [x] `m17-8` Memory behavior · Must
- [x] `m17-9` Load shedding · Should
- [x] `m17-10` Backpressure · Must
- [x] `m17-11` Performance regression detection · Should

## 18 · Reliability & Distributed Systems

[14 topics](../../src/cases/18.txt) · [Catalog](../../src/matrix/13.json)

- [x] `m18-1` Timeouts · Must
- [x] `m18-2` Retries · Must
- [x] `m18-3` Circuit breakers · Should
- [x] `m18-4` Bulkheads · Should
- [x] `m18-5` Graceful degradation · Must
- [x] `m18-6` Idempotency · Must
- [x] `m18-7` Queue durability · Must
- [x] `m18-8` Dead-letter queues · Should
- [x] `m18-9` Backpressure · Must
- [x] `m18-10` Distributed locks · Conditional
- [x] `m18-11` Clock skew · Must
- [x] `m18-12` Network partitions · Must
- [x] `m18-13` Split brain · Conditional
- [x] `m18-14` Cascading failure · Must

## 19 · Observability & Operations

[12 topics](../../src/cases/19.txt) · [Catalog](../../src/matrix/13.json)

- [x] `m19-1` Structured logging · Must
- [x] `m19-2` Metrics · Must
- [x] `m19-3` Distributed tracing · Should
- [x] `m19-4` Correlation IDs · Must
- [x] `m19-5` Health checks · Must
- [x] `m19-6` Dashboards · Must
- [x] `m19-7` Alerting · Must
- [x] `m19-8` Audit logs · Must
- [x] `m19-9` Log retention · Must
- [x] `m19-10` Sensitive-data redaction · Must
- [x] `m19-11` OpenTelemetry · Should
- [x] `m19-12` Operational runbooks · Must

## 20 · SRE, SLOs & Incident Management

[11 topics](../../src/cases/20.txt) · [Catalog](../../src/matrix/13.json)

- [x] `m20-1` SLI · Must
- [x] `m20-2` SLO · Must
- [x] `m20-3` SLA · Must
- [x] `m20-4` Error budgets · Should
- [x] `m20-5` On-call · Conditional
- [x] `m20-6` Incident severity · Must
- [x] `m20-7` Incident commander · Should
- [x] `m20-8` Incident communications · Must
- [x] `m20-9` Root-cause analysis · Must
- [x] `m20-10` Postmortems · Must
- [x] `m20-11` Toil reduction · Should

## 21 · Backup, Disaster Recovery & Business Continuity

[11 topics](../../src/cases/21.txt) · [Catalog](../../src/matrix/13.json)

- [x] `m21-1` Backup strategy · Must
- [x] `m21-2` RPO · Must
- [x] `m21-3` RTO · Must
- [x] `m21-4` Restore testing · Must
- [x] `m21-5` Off-site backups · Must
- [x] `m21-6` Immutable backups · Should
- [x] `m21-7` Encryption of backups · Must
- [x] `m21-8` Disaster recovery runbooks · Must
- [x] `m21-9` Failover · Conditional
- [x] `m21-10` Business continuity · Must
- [x] `m21-11` Regional disaster planning · Conditional

## 22 · Release, Versioning & Change Management

[11 topics](../../src/cases/22.txt) · [Catalog](../../src/matrix/13.json)

- [x] `m22-1` Semantic versioning · Should
- [x] `m22-2` Release branches · Conditional
- [x] `m22-3` Release notes · Must
- [x] `m22-4` Deprecation policy · Must
- [x] `m22-5` EOL policy · Must
- [x] `m22-6` Feature flags · Should
- [x] `m22-7` Canary releases · Conditional
- [x] `m22-8` Blue/green deployment · Conditional
- [x] `m22-9` Rolling deployments · Conditional
- [x] `m22-10` Change approval · Must
- [x] `m22-11` Emergency changes · Must

## 23 · Automatic Updates & On-Premise Lifecycle

[16 topics](../../src/cases/23.txt) · [Catalog](../../src/matrix/13.json)

- [x] `m23-1` Update agent · Conditional
- [x] `m23-2` Signed update packages · Must
- [x] `m23-3` Release manifests · Must
- [x] `m23-4` Artifact hashes · Must
- [x] `m23-5` Update channels · Should
- [x] `m23-6` Staged downloads · Should
- [x] `m23-7` Customer approval modes · Must
- [x] `m23-8` Maintenance windows · Should
- [x] `m23-9` Database migration during upgrade · Must
- [x] `m23-10` Post-update health checks · Must
- [x] `m23-11` Automatic rollback · Must
- [x] `m23-12` Downgrade protection · Must
- [x] `m23-13` Release revocation · Should
- [x] `m23-14` Offline/air-gapped updates · Conditional
- [x] `m23-15` Update-server outage behavior · Must
- [x] `m23-16` Update audit trail · Must

## 24 · Licensing, Entitlements & Activation

[13 topics](../../src/cases/24.txt) · [Catalog](../../src/matrix/24.json)

- [x] `m24-1` License models · Must
- [x] `m24-2` Entitlements · Must
- [x] `m24-3` Feature gating · Must
- [x] `m24-4` Activation · Conditional
- [x] `m24-5` License signing · Must
- [x] `m24-6` License server · Conditional
- [x] `m24-7` Offline licensing · Conditional
- [x] `m24-8` Grace periods · Must
- [x] `m24-9` License revocation · Conditional
- [x] `m24-10` Maintenance/update rights · Must
- [x] `m24-11` License outage behavior · Must
- [x] `m24-12` Clock tampering · Conditional
- [x] `m24-13` License audit · Should

## 25 · Intellectual Property & Code Protection

[10 topics](../../src/cases/25.txt) · [Catalog](../../src/matrix/24.json)

- [x] `m25-1` Source distribution policy · Must
- [x] `m25-2` Binary distribution · Conditional
- [x] `m25-3` Code signing · Must
- [x] `m25-4` Obfuscation · Optional
- [x] `m25-5` Server-side IP placement · Must
- [x] `m25-6` Tamper detection · Conditional
- [x] `m25-7` Watermarking/fingerprinting · Optional
- [x] `m25-8` Employee IP ownership · Must
- [x] `m25-9` Contractor IP ownership · Must
- [x] `m25-10` Reverse-engineering threat model · Must

## 26 · Privacy & Data Governance

[11 topics](../../src/cases/26.txt) · [Catalog](../../src/matrix/24.json)

- [x] `m26-1` Data inventory · Must
- [x] `m26-2` Data classification · Must
- [x] `m26-3` Data minimization · Must
- [x] `m26-4` Purpose limitation · Must
- [x] `m26-5` Retention policy · Must
- [x] `m26-6` Deletion workflows · Must
- [x] `m26-7` Data export · Should
- [x] `m26-8` Data residency · Conditional
- [x] `m26-9` Data processing records · Conditional
- [x] `m26-10` Privacy by design · Must
- [x] `m26-11` Privacy incident response · Must

## 27 · Compliance & Control Frameworks

[13 topics](../../src/cases/27.txt) · [Catalog](../../src/matrix/24.json)

- [x] `m27-1` Control mapping · Must
- [x] `m27-2` ISO/IEC 27001 · Conditional
- [x] `m27-3` SOC 2 · Conditional
- [x] `m27-4` NIST CSF/SSDF · Should
- [x] `m27-5` CIS Benchmarks · Should
- [x] `m27-6` OWASP guidance · Must
- [x] `m27-7` PCI DSS · Conditional
- [x] `m27-8` HIPAA · Conditional
- [x] `m27-9` GDPR · Conditional
- [x] `m27-10` India DPDP framework · Conditional
- [x] `m27-11` FedRAMP · Conditional
- [x] `m27-12` Evidence collection · Must
- [x] `m27-13` Risk acceptance · Must

## 28 · Customer & Enterprise Administration

[12 topics](../../src/cases/28.txt) · [Catalog](../../src/matrix/24.json)

- [x] `m28-1` Admin console · Must
- [x] `m28-2` Role management · Must
- [x] `m28-3` User lifecycle · Must
- [x] `m28-4` Tenant administration · Conditional
- [x] `m28-5` Audit viewer · Must
- [x] `m28-6` Diagnostics · Must
- [x] `m28-7` Health status · Must
- [x] `m28-8` Configuration UI · Should
- [x] `m28-9` Backup management · Conditional
- [x] `m28-10` Update management · Conditional
- [x] `m28-11` License management · Conditional
- [x] `m28-12` Support bundle · Should

## 29 · Multi-Tenancy & Isolation

[10 topics](../../src/cases/29.txt) · [Catalog](../../src/matrix/24.json)

- [x] `m29-1` Tenant isolation model · Must
- [x] `m29-2` Tenant-aware authorization · Must
- [x] `m29-3` Tenant-aware caching · Must
- [x] `m29-4` Tenant-aware queues · Must
- [x] `m29-5` Tenant-aware storage · Must
- [x] `m29-6` Cross-tenant testing · Must
- [x] `m29-7` Tenant provisioning · Must
- [x] `m29-8` Tenant deletion · Must
- [x] `m29-9` Tenant migration · Conditional
- [x] `m29-10` Noisy-neighbor controls · Should

## 30 · Customer Support, SLA & Service Operations

[10 topics](../../src/cases/30.txt) · [Catalog](../../src/matrix/24.json)

- [x] `m30-1` Support tiers · Should
- [x] `m30-2` Severity definitions · Must
- [x] `m30-3` SLA/SLO alignment · Must
- [x] `m30-4` Escalation process · Must
- [x] `m30-5` Maintenance communication · Must
- [x] `m30-6` Knowledge base · Should
- [x] `m30-7` Troubleshooting guides · Must
- [x] `m30-8` Secure remote support · Conditional
- [x] `m30-9` Customer incident communication · Must
- [x] `m30-10` Support data handling · Must

## 31 · Documentation & Knowledge Management

[13 topics](../../src/cases/31.txt) · [Catalog](../../src/matrix/24.json)

- [x] `m31-1` README · Must
- [x] `m31-2` Developer guide · Must
- [x] `m31-3` Architecture documentation · Must
- [x] `m31-4` API documentation · Must
- [x] `m31-5` Deployment documentation · Must
- [x] `m31-6` Operations runbooks · Must
- [x] `m31-7` Security documentation · Must
- [x] `m31-8` Disaster recovery runbook · Must
- [x] `m31-9` Upgrade guide · Must
- [x] `m31-10` Administrator guide · Must
- [x] `m31-11` Customer/user documentation · Must
- [x] `m31-12` Decision records · Must
- [x] `m31-13` Documentation ownership · Should

## 32 · Governance, Ownership & Decision Making

[9 topics](../../src/cases/32.txt) · [Catalog](../../src/matrix/24.json)

- [x] `m32-1` Ownership matrix · Must
- [x] `m32-2` RACI · Should
- [x] `m32-3` Approval roles · Must
- [x] `m32-4` Separation of duties · Must
- [x] `m32-5` Change management · Must
- [x] `m32-6` Exception management · Must
- [x] `m32-7` Policy lifecycle · Should
- [x] `m32-8` Risk register · Must
- [x] `m32-9` Auditability · Must

## 33 · Internal Company Security

[10 topics](../../src/cases/33.txt) · [Catalog](../../src/matrix/24.json)

- [x] `m33-1` Employee onboarding · Must
- [x] `m33-2` Employee offboarding · Must
- [x] `m33-3` Privileged access management · Must
- [x] `m33-4` MFA · Must
- [x] `m33-5` Password manager · Must
- [x] `m33-6` Endpoint security · Must
- [x] `m33-7` Cloud access reviews · Must
- [x] `m33-8` Production access reviews · Must
- [x] `m33-9` Vendor risk management · Should
- [x] `m33-10` Security training · Should

## 34 · Incident Response & Security Operations

[11 topics](../../src/cases/34.txt) · [Catalog](../../src/matrix/24.json)

- [x] `m34-1` Incident response plan · Must
- [x] `m34-2` Security incident classification · Must
- [x] `m34-3` Detection · Must
- [x] `m34-4` Triage · Must
- [x] `m34-5` Containment · Must
- [x] `m34-6` Eradication · Must
- [x] `m34-7` Recovery · Must
- [x] `m34-8` Evidence preservation · Must
- [x] `m34-9` Customer notification · Conditional
- [x] `m34-10` Security postmortem · Must
- [x] `m34-11` Vulnerability disclosure · Should

## 35 · Vulnerability Management & Penetration Testing

[11 topics](../../src/cases/35.txt) · [Catalog](../../src/matrix/35.json)

- [x] `m35-1` Vulnerability scanning · Must
- [x] `m35-2` SAST · Should
- [x] `m35-3` DAST · Conditional
- [x] `m35-4` Dependency scanning · Must
- [x] `m35-5` Container scanning · Must
- [x] `m35-6` Penetration testing · Conditional
- [x] `m35-7` Red teaming · Conditional
- [x] `m35-8` Severity classification · Must
- [x] `m35-9` Remediation SLAs · Must
- [x] `m35-10` Risk exceptions · Must
- [x] `m35-11` Security advisories · Should

## 36 · Legal, Contracts & Commercial Controls

[13 topics](../../src/cases/36.txt) · [Catalog](../../src/matrix/35.json)

- [x] `m36-1` EULA/license agreement · Must
- [x] `m36-2` Subscription agreement · Conditional
- [x] `m36-3` Enterprise agreement · Conditional
- [x] `m36-4` SLA · Conditional
- [x] `m36-5` DPA · Conditional
- [x] `m36-6` Privacy policy · Must
- [x] `m36-7` IP ownership · Must
- [x] `m36-8` Confidentiality · Must
- [x] `m36-9` Warranty limitations · Conditional
- [x] `m36-10` Liability limitations · Conditional
- [x] `m36-11` Support terms · Must
- [x] `m36-12` Maintenance/update rights · Must
- [x] `m36-13` Termination/offboarding · Must

## 37 · Technical Economics & FinOps

[8 topics](../../src/cases/37.txt) · [Catalog](../../src/matrix/35.json)

- [x] `m37-1` Total cost of ownership · Must
- [x] `m37-2` Cloud cost management · Conditional
- [x] `m37-3` Unit economics · Must
- [x] `m37-4` Capacity economics · Should
- [x] `m37-5` Build-vs-buy economics · Must
- [x] `m37-6` Technical debt economics · Should
- [x] `m37-7` Support economics · Must
- [x] `m37-8` On-prem deployment economics · Conditional

## 38 · Technical Debt, Legacy & Modernization

[9 topics](../../src/cases/38.txt) · [Catalog](../../src/matrix/35.json)

- [x] `m38-1` Technical debt classification · Must
- [x] `m38-2` Debt register · Should
- [x] `m38-3` Refactoring strategy · Must
- [x] `m38-4` Legacy assessment · Must
- [x] `m38-5` Strangler pattern · Should
- [x] `m38-6` Compatibility layers · Should
- [x] `m38-7` Rewrite decision framework · Must
- [x] `m38-8` Legacy dependency isolation · Should
- [x] `m38-9` Modernization roadmap · Should

## 39 · Migration, Portability & Vendor Exit

[10 topics](../../src/cases/39.txt) · [Catalog](../../src/matrix/35.json)

- [x] `m39-1` Data export · Must
- [x] `m39-2` Import workflows · Should
- [x] `m39-3` Cloud migration · Conditional
- [x] `m39-4` On-prem migration · Conditional
- [x] `m39-5` Vendor lock-in analysis · Should
- [x] `m39-6` Portability architecture · Should
- [x] `m39-7` Migration rehearsal · Must
- [x] `m39-8` Rollback plan · Must
- [x] `m39-9` Cutover strategy · Must
- [x] `m39-10` Data reconciliation · Must

## 40 · End-of-Life & Product Retirement

[9 topics](../../src/cases/40.txt) · [Catalog](../../src/matrix/35.json)

- [x] `m40-1` Version EOL policy · Must
- [x] `m40-2` Dependency EOL monitoring · Must
- [x] `m40-3` Security support window · Must
- [x] `m40-4` Customer migration plan · Must
- [x] `m40-5` Data export before retirement · Must
- [x] `m40-6` Decommissioning · Must
- [x] `m40-7` License termination · Conditional
- [x] `m40-8` Archive strategy · Should
- [x] `m40-9` EOL communications · Must

## 41 · AI & Agentic Systems

[13 topics](../../src/cases/41.txt) · [Catalog](../../src/matrix/35.json)

- [x] `m41-1` Model threat modeling · Must
- [x] `m41-2` Prompt injection · Must
- [x] `m41-3` Data leakage · Must
- [x] `m41-4` Tool authorization · Must
- [x] `m41-5` Human approval · Conditional
- [x] `m41-6` RAG security · Must
- [x] `m41-7` Model/version management · Must
- [x] `m41-8` Evaluation · Must
- [x] `m41-9` AI observability · Should
- [x] `m41-10` Provider failure · Must
- [x] `m41-11` AI cost controls · Must
- [x] `m41-12` Agent sandboxing · Conditional
- [x] `m41-13` AI supply chain · Must

## 42 · Desktop & Mobile Software

[10 topics](../../src/cases/42.txt) · [Catalog](../../src/matrix/35.json)

- [x] `m42-1` Installer security · Must
- [x] `m42-2` Auto-update security · Must
- [x] `m42-3` Local data protection · Must
- [x] `m42-4` OS permissions · Must
- [x] `m42-5` Secure local storage · Must
- [x] `m42-6` Offline behavior · Must
- [x] `m42-7` Client/server compatibility · Must
- [x] `m42-8` Crash reporting privacy · Must
- [x] `m42-9` Platform signing · Conditional
- [x] `m42-10` Local tamper model · Must

## 43 · Embedded, Edge & Industrial Software

[9 topics](../../src/cases/43.txt) · [Catalog](../../src/matrix/35.json)

- [x] `m43-1` Hardware threat modeling · Must
- [x] `m43-2` Secure boot · Conditional
- [x] `m43-3` Firmware signing · Must
- [x] `m43-4` OTA update security · Must
- [x] `m43-5` Offline operation · Must
- [x] `m43-6` Resource constraints · Must
- [x] `m43-7` Physical tampering · Conditional
- [x] `m43-8` Safety boundaries · Conditional
- [x] `m43-9` Telemetry resilience · Should

## 44 · Enterprise Integrations & Identity Ecosystems

[10 topics](../../src/cases/44.txt) · [Catalog](../../src/matrix/35.json)

- [x] `m44-1` Enterprise SSO · Conditional
- [x] `m44-2` Directory integration · Conditional
- [x] `m44-3` SCIM · Conditional
- [x] `m44-4` SIEM integration · Conditional
- [x] `m44-5` SMTP/email integration · Conditional
- [x] `m44-6` Proxy support · Conditional
- [x] `m44-7` Private registry · Conditional
- [x] `m44-8` Webhook/event integration · Should
- [x] `m44-9` Enterprise API quotas · Conditional
- [x] `m44-10` Custom domains/certificates · Conditional

## 45 · Architecture & Security Anti-Patterns

[15 topics](../../src/cases/45.txt) · [Catalog](../../src/matrix/35.json)

- [x] `m45-1` Security by obscurity · Must
- [x] `m45-2` Client-side authorization · Must
- [x] `m45-3` Secrets in frontend · Must
- [x] `m45-4` Secrets in Git · Must
- [x] `m45-5` Hard-coded admin accounts · Must
- [x] `m45-6` Infinite retries · Must
- [x] `m45-7` No timeouts · Must
- [x] `m45-8` Manual production fixes · Must
- [x] `m45-9` Shared accounts · Must
- [x] `m45-10` Unreviewed dependency addition · Must
- [x] `m45-11` Untested backups · Must
- [x] `m45-12` Direct DB production edits · Must
- [x] `m45-13` Unsigned updates · Must
- [x] `m45-14` Customer-editable trust roots · Must
- [x] `m45-15` Over-centralized services · Should

## 46 · Universal Decision Frameworks

[14 topics](../../src/cases/46.txt) · [Catalog](../../src/matrix/35.json)

- [x] `m46-1` Applicability analysis · Must
- [x] `m46-2` Risk-based prioritization · Must
- [x] `m46-3` Must/Should/Conditional/Optional classification · Must
- [x] `m46-4` Threat → control mapping · Must
- [x] `m46-5` Requirement → evidence mapping · Must
- [x] `m46-6` Policy → mechanism → automation · Must
- [x] `m46-7` Defense-in-depth analysis · Must
- [x] `m46-8` Blast-radius analysis · Must
- [x] `m46-9` Failure-mode analysis · Must
- [x] `m46-10` Cost-benefit analysis · Must
- [x] `m46-11` Reversibility analysis · Should
- [x] `m46-12` Maturity assessment · Must
- [x] `m46-13` Control ownership · Must
- [x] `m46-14` Continuous review · Must
