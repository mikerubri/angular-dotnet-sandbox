§MBEL:5.0

[FOCUS]
@state::DEVELOP
@feature::01-health-version
@branch::feature/01-health-version
@flow::j-step{step#1}
@plan::tasks/01-health-version/plan.md
>block::01-health-version✓{/api/health→version=AppVersion.Current}

[CONTEXT]
©User>studying::Course{how-deploy-works,m01-tre-modi,exercise§7.point5}
@deploy::scripts/deploy.sh{fakeLocalServer:artifacts/server,port#5180}
@ci::GitHubActions{ci.yml:checks→PR→production,cd.yml:windows-latest}
