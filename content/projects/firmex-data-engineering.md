---
title: Data pipelines and forecasting at Firmex
org: Firmex · Contract
order: 6
category: Data engineering and MLOps
tagline: Reliable pipelines, secure processing and automated forecasting, running in production.
summary: Contract work building and running production data pipelines, secure encryption workflows and forecasting models on AWS.
stack: Python, SQL, Apache Airflow, AWS MWAA, Amazon S3, Redshift, SageMaker, Lambda, Amazon ECR, Docker, AGE encryption, XGBoost, Random Forest
---

## The problem

Firmex ran sales, marketing, forecasting and reporting across several platforms, including Salesforce, Pardot and Jira. The business needed that data integrated reliably, processed securely, and turned into reports and forecasts people could trust.

## What I built

- **70+ production Airflow DAGs** for ingestion, transformation, encryption and reporting, running on AWS Managed Workflows for Apache Airflow (MWAA), which I also upgraded and maintained.
- **Integrations** with Salesforce, Pardot, Jira and internal reporting APIs, with retries and error handling so a flaky source doesn't break a run.
- **Secure encryption workflows** using AGE, Docker, AWS Lambda and Amazon ECR, protecting sensitive financial and deal room data.
- **Forecasting and scoring.** I maintained and improved revenue forecasting and opportunity scoring pipelines using Random Forest and XGBoost on SageMaker.

## Keeping it running

A lot of the value was in fixing what broke. I resolved data integrity issues in Redshift (deduplication, checkpointing, incremental loads) and investigated production incidents such as out-of-memory failures, batch inference errors, and mismatches between S3 and Redshift.

## Impact

- **70+** production pipelines built and maintained
- **Up to 90% less time** spent on manual tasks
- More reliable reporting, stronger protection for sensitive data, and forecasting that runs on its own
