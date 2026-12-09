§MBEL:5.0

[FOCUS]
@state::IDLE

[CONTEXT]
©User>studying::Course{how-deploy-works,m01-tre-modi,exercise§7.point5}
@deploy::scripts/deploy.sh{fakeLocalServer:artifacts/server,port#5180}
@ci::GitHubActions{ci.yml:checks→PR→production,cd.yml:windows-latest}
