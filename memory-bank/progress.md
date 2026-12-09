§MBEL:5.0

[01-health-version]
@flow::j-step
>step1::/api/health→{status,version:shortCommit#7}✓
  >block::01-health-version✓{AppVersion.cs+Health record+4 tests}
  ?checkedByUser::pending
?close::/dev:j-close→/dev:j-release{exercise§7.point5}
