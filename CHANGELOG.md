# Changelog

## [1.8.5](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.8.4...v1.8.5) (2027-01-01)


### Bug fixes

* **client:** keep a worker running when one of its job events fails ([#531](https://github.com/dimension-studios-inc/better-bull-board/issues/531)) ([5067a3c](https://github.com/dimension-studios-inc/better-bull-board/commit/5067a3ca5c247279bbd06e2d0a611990fa93d526))
* **deps:** update dependencies ([#521](https://github.com/dimension-studios-inc/better-bull-board/issues/521)) ([6d02009](https://github.com/dimension-studios-inc/better-bull-board/commit/6d0200944e80a0e312a980678c6edf0bb300ff86))
* **deps:** update dependencies ([#529](https://github.com/dimension-studios-inc/better-bull-board/issues/529)) ([c6a35c1](https://github.com/dimension-studios-inc/better-bull-board/commit/c6a35c1a6ea833956a5c0a148bc531f62ce58bd4))
* **deps:** update dependency ws to v8.23.4 [security] ([#530](https://github.com/dimension-studios-inc/better-bull-board/issues/530)) ([3059de0](https://github.com/dimension-studios-inc/better-bull-board/commit/3059de0000a6d84c213a50007828463f6762751e))

## [1.8.4](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.8.3...v1.8.4) (2026-12-24)


### Performance

* **db:** keep the job search off the runs table ([#516](https://github.com/dimension-studios-inc/better-bull-board/issues/516)) ([6ec8c8b](https://github.com/dimension-studios-inc/better-bull-board/commit/6ec8c8ba7561075cac3aa2c10702336c65246446))

## [1.8.3](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.8.2...v1.8.3) (2026-12-23)


### Bug fixes

* **app:** compile the OAuth metadata routes into the executable ([#513](https://github.com/dimension-studios-inc/better-bull-board/issues/513)) ([2fa4a80](https://github.com/dimension-studios-inc/better-bull-board/commit/2fa4a80508431b520ed9f7f2eee0f1a7fa90cf3d))

## [1.8.2](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.8.1...v1.8.2) (2026-12-23)


### Bug fixes

* **ingest:** count retention from when a run is due ([#511](https://github.com/dimension-studios-inc/better-bull-board/issues/511)) ([1f9078d](https://github.com/dimension-studios-inc/better-bull-board/commit/1f9078d4e6de543fdd24c94102e8d6edca524641))

## [1.8.1](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.8.0...v1.8.1) (2026-12-23)


### Bug fixes

* **ingest:** keep the runs scheduled more than 24 days ahead ([#509](https://github.com/dimension-studios-inc/better-bull-board/issues/509)) ([d3cc82d](https://github.com/dimension-studios-inc/better-bull-board/commit/d3cc82d9c4ea76143822f84292ae32f5ecbcfb04))

## [1.8.0](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.7.3...v1.8.0) (2026-12-23)


### Features

* **k8s:** alert when a pod runs out of memory ([#508](https://github.com/dimension-studios-inc/better-bull-board/issues/508)) ([6efe1b3](https://github.com/dimension-studios-inc/better-bull-board/commit/6efe1b32926b613b5dbdf78bc27e5b08c8b0b75c))


### Bug fixes

* **app:** limit sign-in attempts and shorten sessions to 30 days ([#504](https://github.com/dimension-studios-inc/better-bull-board/issues/504)) ([db20457](https://github.com/dimension-studios-inc/better-bull-board/commit/db20457d12b52b5afd0120b8601de6f7a9b0c17d))
* **app:** stop mcp clients from reconnecting every second ([#502](https://github.com/dimension-studios-inc/better-bull-board/issues/502)) ([d9bd7fc](https://github.com/dimension-studios-inc/better-bull-board/commit/d9bd7fcf02307575db3660d2a4c74753220c3eb3))
* **ingest:** count the runs that finish after their hour in the dashboard ([#506](https://github.com/dimension-studios-inc/better-bull-board/issues/506)) ([ce4168c](https://github.com/dimension-studios-inc/better-bull-board/commit/ce4168c1b7dfcf62ddfaeabbb723df3acf285c7e))
* **ingest:** require a signed-in user on the websocket ([#503](https://github.com/dimension-studios-inc/better-bull-board/issues/503)) ([eb574dd](https://github.com/dimension-studios-inc/better-bull-board/commit/eb574dd468f59e168af74700aa2e9c5364f6cbea))
* **k8s:** run postgres 17.12 ([#500](https://github.com/dimension-studios-inc/better-bull-board/issues/500)) ([8c13ade](https://github.com/dimension-studios-inc/better-bull-board/commit/8c13adefe2716f1bfd7097eafd0063bedca332d0))


### Performance

* **core:** answer run searches from indexes ([#505](https://github.com/dimension-studios-inc/better-bull-board/issues/505)) ([efee5ed](https://github.com/dimension-studios-inc/better-bull-board/commit/efee5edc6548e5330eff4287628d6c7cd091e01f))

## [1.7.3](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.7.2...v1.7.3) (2026-12-23)


### Bug fixes

* **deps:** update bun to v1.4.5 ([#475](https://github.com/dimension-studios-inc/better-bull-board/issues/475)) ([802546f](https://github.com/dimension-studios-inc/better-bull-board/commit/802546f4d4d3bb21b5d4069059e22f81e75aed24))
* **deps:** update dependencies ([#458](https://github.com/dimension-studios-inc/better-bull-board/issues/458)) ([279cf79](https://github.com/dimension-studios-inc/better-bull-board/commit/279cf79b159b0fd28b021acc5bc61fde940ce89f))
* **deps:** update dependencies ([#467](https://github.com/dimension-studios-inc/better-bull-board/issues/467)) ([3dce107](https://github.com/dimension-studios-inc/better-bull-board/commit/3dce1073f414f8e6e5273ee384a0c840e0209405))
* **deps:** update dependencies ([#477](https://github.com/dimension-studios-inc/better-bull-board/issues/477)) ([9725f1f](https://github.com/dimension-studios-inc/better-bull-board/commit/9725f1f697f88a03f00a8f9ff13d150ab94f2562))
* **deps:** update dependencies ([#480](https://github.com/dimension-studios-inc/better-bull-board/issues/480)) ([0fe5a7b](https://github.com/dimension-studios-inc/better-bull-board/commit/0fe5a7b7b6058586f30ff4e7e92988a75b6ce481))
* **deps:** update dependencies ([#482](https://github.com/dimension-studios-inc/better-bull-board/issues/482)) ([fd609fd](https://github.com/dimension-studios-inc/better-bull-board/commit/fd609fd95fe43fbd9736ea96a628f47286208fb8))
* **deps:** update dependencies ([#488](https://github.com/dimension-studios-inc/better-bull-board/issues/488)) ([c68d136](https://github.com/dimension-studios-inc/better-bull-board/commit/c68d1360d7a810af2df736dadf80325fb3d0b936))
* **deps:** update dependencies ([#490](https://github.com/dimension-studios-inc/better-bull-board/issues/490)) ([c568a85](https://github.com/dimension-studios-inc/better-bull-board/commit/c568a85eed2dd06227cca75c707592a3417e2538))
* **deps:** update dependencies ([#494](https://github.com/dimension-studios-inc/better-bull-board/issues/494)) ([c42389f](https://github.com/dimension-studios-inc/better-bull-board/commit/c42389f96421bd929bd5dd0805d85a4a75316e64))
* **deps:** update dependency cronstrue to v3.41.0 ([#472](https://github.com/dimension-studios-inc/better-bull-board/issues/472)) ([ee03c2d](https://github.com/dimension-studios-inc/better-bull-board/commit/ee03c2ddb722e1b0aa2840f6f9676b73d7fbeb80))
* **deps:** update dependency motion to v14.11.1 ([#463](https://github.com/dimension-studios-inc/better-bull-board/issues/463)) ([fd2d166](https://github.com/dimension-studios-inc/better-bull-board/commit/fd2d166fa60517483818ffe33419aa1a18b1d891))
* **deps:** update node.js to v24.22.2 ([#459](https://github.com/dimension-studios-inc/better-bull-board/issues/459)) ([9ee2faa](https://github.com/dimension-studios-inc/better-bull-board/commit/9ee2faaad703aaec2fd5a40ec9f05ab0d570b009))
* **deps:** update node.js to v24.22.3 ([#468](https://github.com/dimension-studios-inc/better-bull-board/issues/468)) ([aa4a0d9](https://github.com/dimension-studios-inc/better-bull-board/commit/aa4a0d9e6eead9ecfffe69623dd57a4383b24e4b))
* **deps:** update node.js to v24.23.0 ([#492](https://github.com/dimension-studios-inc/better-bull-board/issues/492)) ([d3b030b](https://github.com/dimension-studios-inc/better-bull-board/commit/d3b030bf29a4c8f3c161973d8ae0d019e246db69))
* **ingest:** delete buffered logs whose run never arrived ([#497](https://github.com/dimension-studios-inc/better-bull-board/issues/497)) ([b5fe2be](https://github.com/dimension-studios-inc/better-bull-board/commit/b5fe2bec8e0a504a5281afe8b791db867a21164b))
* **ingest:** drop websocket throttle entries once their window ends ([#496](https://github.com/dimension-studios-inc/better-bull-board/issues/496)) ([5525a7a](https://github.com/dimension-studios-inc/better-bull-board/commit/5525a7aed207cab147b938db2268645122566d37))
* **k8s:** keep postgres on 17 and size requests from measured use ([#499](https://github.com/dimension-studios-inc/better-bull-board/issues/499)) ([f32654b](https://github.com/dimension-studios-inc/better-bull-board/commit/f32654b8bf25c49024d7b341a7ede324004989fd))


### Build and deployment

* compile the app and ingest to native executables ([#498](https://github.com/dimension-studios-inc/better-bull-board/issues/498)) ([5bffc9e](https://github.com/dimension-studios-inc/better-bull-board/commit/5bffc9eabe1ffb80a95a6f36525f8f0600917760))

## [1.7.2](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.7.1...v1.7.2) (2026-11-19)


### Bug fixes

* **k8s:** read the Postgres user from the env in the probes ([#453](https://github.com/dimension-studios-inc/better-bull-board/issues/453)) ([d36770b](https://github.com/dimension-studios-inc/better-bull-board/commit/d36770bc4d0bd2b43b858a677e85e88af796aade))


### Performance

* **db:** drop unused and redundant job indexes ([#455](https://github.com/dimension-studios-inc/better-bull-board/issues/455)) ([a834373](https://github.com/dimension-studios-inc/better-bull-board/commit/a8343739fad23ed07bc665b5fddaa87602f8a29c))

## [1.7.1](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.7.0...v1.7.1) (2026-11-18)


### Bug fixes

* **deps:** update dependencies ([#445](https://github.com/dimension-studios-inc/better-bull-board/issues/445)) ([c602e7d](https://github.com/dimension-studios-inc/better-bull-board/commit/c602e7d47cf098cfbd656c2aa1c037569fa7b607))
* **deps:** update dependency next to v16.4.5 [security] ([#451](https://github.com/dimension-studios-inc/better-bull-board/issues/451)) ([9f34608](https://github.com/dimension-studios-inc/better-bull-board/commit/9f34608aa83d7db6e6ee96b04380276d2af9a4a2))
* **ingest:** delete expired job runs in batches ([#452](https://github.com/dimension-studios-inc/better-bull-board/issues/452)) ([21b338d](https://github.com/dimension-studios-inc/better-bull-board/commit/21b338d19f953db950592cb7be1499fe98d45ee6))

## [1.7.0](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.6.0...v1.7.0) (2026-11-13)


### Features

* **app:** open the run details from a run summary bar ([#441](https://github.com/dimension-studios-inc/better-bull-board/issues/441)) ([ed7470b](https://github.com/dimension-studios-inc/better-bull-board/commit/ed7470be282bcea4be9ac8c5c719496d3244f2c9))

## [1.6.0](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.5.0...v1.6.0) (2026-11-13)


### Features

* **app:** show run and log details in a drawer ([#440](https://github.com/dimension-studios-inc/better-bull-board/issues/440)) ([3a55044](https://github.com/dimension-studios-inc/better-bull-board/commit/3a550447e58cb3cdb84a3b3b4e5441d8062046b4))


### Bug fixes

* **deps:** update dependencies ([#434](https://github.com/dimension-studios-inc/better-bull-board/issues/434)) ([6787845](https://github.com/dimension-studios-inc/better-bull-board/commit/678784523d4672d6422643925f61470c7b34ceaa))
* **deps:** update dependency @tanstack/react-query to v5.105.0 ([#439](https://github.com/dimension-studios-inc/better-bull-board/issues/439)) ([2f4b9d8](https://github.com/dimension-studios-inc/better-bull-board/commit/2f4b9d83c377a50ffde2a84f7be5e54e37ff4099))
* **deps:** update node.js to v24.22.1 ([#435](https://github.com/dimension-studios-inc/better-bull-board/issues/435)) ([e5a56d6](https://github.com/dimension-studios-inc/better-bull-board/commit/e5a56d6e9e6ff4f530f1a742fdb15f1ce665f3b2))

## [1.5.0](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.4.0...v1.5.0) (2026-11-03)


### Features

* **app:** restore direct links to run logs ([#431](https://github.com/dimension-studios-inc/better-bull-board/issues/431)) ([6e4500f](https://github.com/dimension-studios-inc/better-bull-board/commit/6e4500f8eaa278452c211f8abcc1fc7d57b7c38a))


### Bug fixes

* **app:** keep the query string through the login redirect ([#429](https://github.com/dimension-studios-inc/better-bull-board/issues/429)) ([f494af8](https://github.com/dimension-studios-inc/better-bull-board/commit/f494af84d75842e456d65619c6e5c1bad3a95059))
* **deps:** update dependencies ([#416](https://github.com/dimension-studios-inc/better-bull-board/issues/416)) ([e8df7a5](https://github.com/dimension-studios-inc/better-bull-board/commit/e8df7a58b6e265ea2cd35e3652acc151628ce5da))
* **deps:** update dependencies ([#427](https://github.com/dimension-studios-inc/better-bull-board/issues/427)) ([e509d91](https://github.com/dimension-studios-inc/better-bull-board/commit/e509d91f429d42afbf4e610c6b8d919e3cbe062c))
* **deps:** update dependency cronstrue to v3.33.0 ([#423](https://github.com/dimension-studios-inc/better-bull-board/issues/423)) ([5dd7a96](https://github.com/dimension-studios-inc/better-bull-board/commit/5dd7a96a62d764287da0d4b9bd5a40ebf387d7db))
* **deps:** update dependency motion to v14.4.0 ([#425](https://github.com/dimension-studios-inc/better-bull-board/issues/425)) ([9b6a7b5](https://github.com/dimension-studios-inc/better-bull-board/commit/9b6a7b57f34ccb8a6cea007030dd0764c8fc1f9d))
* **deps:** update node.js to v24.22.0 ([#419](https://github.com/dimension-studios-inc/better-bull-board/issues/419)) ([91a0f30](https://github.com/dimension-studios-inc/better-bull-board/commit/91a0f305c40a65b911f88543a031a6b1735fd691))


### Reverts

* **app:** drop direct links to run logs ([#430](https://github.com/dimension-studios-inc/better-bull-board/issues/430)) ([841c8ed](https://github.com/dimension-studios-inc/better-bull-board/commit/841c8ed715f5f4482d6c768db69c6f47b3841d75))

## [1.4.0](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.3.0...v1.4.0) (2026-10-30)


### Features

* **app:** link directly to run logs ([#411](https://github.com/dimension-studios-inc/better-bull-board/issues/411)) ([a5b96a3](https://github.com/dimension-studios-inc/better-bull-board/commit/a5b96a3d6992a2a2f4b1c30d87867410bcee8006))


### Bug fixes

* **client:** show plain-object errors and their fields in pino job logs ([#412](https://github.com/dimension-studios-inc/better-bull-board/issues/412)) ([171458f](https://github.com/dimension-studios-inc/better-bull-board/commit/171458fd67ce7deb7c6229dfb6e288bc766c08ba))

## [1.3.0](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.2.0...v1.3.0) (2026-10-30)


### Features

* **mcp:** confirm the decision on the authorize page ([#409](https://github.com/dimension-studios-inc/better-bull-board/issues/409)) ([ae58ca9](https://github.com/dimension-studios-inc/better-bull-board/commit/ae58ca944f6039d37a2763a2f6c60345b752f9c3))

## [1.2.0](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.1.0...v1.2.0) (2026-10-30)


### Features

* **app:** copy a run as an agent prompt from its details ([#407](https://github.com/dimension-studios-inc/better-bull-board/issues/407)) ([e6a4eca](https://github.com/dimension-studios-inc/better-bull-board/commit/e6a4eca0d7e04c76a57dcdba9519ebb185e85243))


### Bug fixes

* **mcp:** keep concurrent MCP clients signed in across refresh rotation ([#406](https://github.com/dimension-studios-inc/better-bull-board/issues/406)) ([0a201e4](https://github.com/dimension-studios-inc/better-bull-board/commit/0a201e403b699cb3ade82dc6ecb13b2b74aed4c6))

## [1.1.0](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.0.1...v1.1.0) (2026-10-28)


### Features

* **client:** relay pino logs to the job ([#403](https://github.com/dimension-studios-inc/better-bull-board/issues/403)) ([b6015b0](https://github.com/dimension-studios-inc/better-bull-board/commit/b6015b03f2e6a61dc260eff7e8e707ebbf6f7a23))

## [1.0.1](https://github.com/dimension-studios-inc/better-bull-board/compare/v1.0.0...v1.0.1) (2026-10-26)


### Bug fixes

* **app:** start the run timeline when the run starts, not when it was queued ([#399](https://github.com/dimension-studios-inc/better-bull-board/issues/399)) ([71b52ff](https://github.com/dimension-studios-inc/better-bull-board/commit/71b52ffa870a47cf1155dd8e48ee9f3c83a54abd))
* **deps:** update dependency @base-ui/react to v1.9.0 ([#372](https://github.com/dimension-studios-inc/better-bull-board/issues/372)) ([e03c5c8](https://github.com/dimension-studios-inc/better-bull-board/commit/e03c5c8c518ed5544c49840fc8fc7a8d79961cfb))
* **deps:** update dependency @modelcontextprotocol/sdk to v1.32.0 ([#345](https://github.com/dimension-studios-inc/better-bull-board/issues/345)) ([73a49d3](https://github.com/dimension-studios-inc/better-bull-board/commit/73a49d3212b49f10cfb7395f6120f1316fca884c))
* **deps:** update dependency @modelcontextprotocol/sdk to v1.32.1 ([#351](https://github.com/dimension-studios-inc/better-bull-board/issues/351)) ([d4b68a8](https://github.com/dimension-studios-inc/better-bull-board/commit/d4b68a80c57bc8abdb3b8182a0d49b8d755d5b69))
* **deps:** update dependency @tanstack/react-query to v5.104.2 ([#382](https://github.com/dimension-studios-inc/better-bull-board/issues/382)) ([3a5f5d2](https://github.com/dimension-studios-inc/better-bull-board/commit/3a5f5d241186501f3ff23e06c107572dcb0462d1))
* **deps:** update dependency bullmq to v6.3.12 ([#366](https://github.com/dimension-studios-inc/better-bull-board/issues/366)) ([f3816fb](https://github.com/dimension-studios-inc/better-bull-board/commit/f3816fb2ed9f72d144de51eca4410d6dde6393c6))
* **deps:** update dependency bullmq to v6.3.13 ([#384](https://github.com/dimension-studios-inc/better-bull-board/issues/384)) ([9025fd2](https://github.com/dimension-studios-inc/better-bull-board/commit/9025fd22a8047c9cfbde06e28549e6529eb0e15f))
* **deps:** update dependency cron-parser to v5.10.2 ([#367](https://github.com/dimension-studios-inc/better-bull-board/issues/367)) ([895f386](https://github.com/dimension-studios-inc/better-bull-board/commit/895f3861af99b38e0ce353cc55b1ed351879e537))
* **deps:** update dependency cronstrue to v3.30.0 ([#355](https://github.com/dimension-studios-inc/better-bull-board/issues/355)) ([cbdb28b](https://github.com/dimension-studios-inc/better-bull-board/commit/cbdb28bcb60b476a6fa8d8ea9bdd220ea6a25bf1))
* **deps:** update dependency cronstrue to v3.31.0 ([#364](https://github.com/dimension-studios-inc/better-bull-board/issues/364)) ([7a4e152](https://github.com/dimension-studios-inc/better-bull-board/commit/7a4e152c52be28782b37988740c77e33c0aa2572))
* **deps:** update dependency cronstrue to v3.32.0 ([#387](https://github.com/dimension-studios-inc/better-bull-board/issues/387)) ([2f14d15](https://github.com/dimension-studios-inc/better-bull-board/commit/2f14d15a45beef1ce6d7c3b2c650ae526b276fd7))
* **deps:** update dependency dotenv to v18.0.6 ([#354](https://github.com/dimension-studios-inc/better-bull-board/issues/354)) ([3aae893](https://github.com/dimension-studios-inc/better-bull-board/commit/3aae8930ae8399d1f4a87d18679953e4af91ea1a))
* **deps:** update dependency dotenv to v18.0.7 ([#371](https://github.com/dimension-studios-inc/better-bull-board/issues/371)) ([21530a5](https://github.com/dimension-studios-inc/better-bull-board/commit/21530a5a66a2489091ff91ca0ff38f3fb3556bd1))
* **deps:** update dependency drizzle-orm to v0.45.4 ([#362](https://github.com/dimension-studios-inc/better-bull-board/issues/362)) ([9c95824](https://github.com/dimension-studios-inc/better-bull-board/commit/9c95824e9c4a7345fc75c5d7c9eb29a8ce2b81f2))
* **deps:** update dependency lucide-react to v1.51.0 ([#346](https://github.com/dimension-studios-inc/better-bull-board/issues/346)) ([8511c2a](https://github.com/dimension-studios-inc/better-bull-board/commit/8511c2a462c3e83cf8136bd6a493b96ee94a7810))
* **deps:** update dependency lucide-react to v1.52.0 ([#347](https://github.com/dimension-studios-inc/better-bull-board/issues/347)) ([aec16a4](https://github.com/dimension-studios-inc/better-bull-board/commit/aec16a4c276cc88b027c69ed7d7b163c8c963fdc))
* **deps:** update dependency lucide-react to v1.53.0 ([#360](https://github.com/dimension-studios-inc/better-bull-board/issues/360)) ([00b125a](https://github.com/dimension-studios-inc/better-bull-board/commit/00b125a3c6f23fd27db3a3bea346d330f34aca51))
* **deps:** update dependency lucide-react to v1.54.0 ([#374](https://github.com/dimension-studios-inc/better-bull-board/issues/374)) ([4e7f1fc](https://github.com/dimension-studios-inc/better-bull-board/commit/4e7f1fc03d9b1b04f731a2ba1438cec6270d034c))
* **deps:** update dependency lucide-react to v1.55.0 ([#375](https://github.com/dimension-studios-inc/better-bull-board/issues/375)) ([70ab78a](https://github.com/dimension-studios-inc/better-bull-board/commit/70ab78ac2c8b7a4173414c756640371b35e577fa))
* **deps:** update dependency motion to v14 ([#344](https://github.com/dimension-studios-inc/better-bull-board/issues/344)) ([b3fdd64](https://github.com/dimension-studios-inc/better-bull-board/commit/b3fdd644e47b6af44d68a352f2872e60d5e8b44c))
* **deps:** update dependency motion to v14.1.0 ([#376](https://github.com/dimension-studios-inc/better-bull-board/issues/376)) ([0eb541f](https://github.com/dimension-studios-inc/better-bull-board/commit/0eb541fede66f673a0fca3982a7f9658c84fa764))
* **deps:** update dependency next to v16.4.0 ([#356](https://github.com/dimension-studios-inc/better-bull-board/issues/356)) ([98b8f3d](https://github.com/dimension-studios-inc/better-bull-board/commit/98b8f3d0e5bde3990f215531e0ddb5ec4a3cafd7))
* **deps:** update dependency next to v16.4.1 [security] ([#395](https://github.com/dimension-studios-inc/better-bull-board/issues/395)) ([32cf494](https://github.com/dimension-studios-inc/better-bull-board/commit/32cf4947da7a9ba97b6ef416f5ee105ae2477129))
* **deps:** update dependency nuqs to v2.10.2 ([#363](https://github.com/dimension-studios-inc/better-bull-board/issues/363)) ([a1b8320](https://github.com/dimension-studios-inc/better-bull-board/commit/a1b83200a70b4f25f4300b659e2dc9c33111e428))
* **deps:** update dependency shadcn to v4.21.3 ([#352](https://github.com/dimension-studios-inc/better-bull-board/issues/352)) ([909cc08](https://github.com/dimension-studios-inc/better-bull-board/commit/909cc0835a465ff8d6f5262f4028ee2873a4fc29))
* **deps:** update dependency shadcn to v4.21.4 ([#357](https://github.com/dimension-studios-inc/better-bull-board/issues/357)) ([1524199](https://github.com/dimension-studios-inc/better-bull-board/commit/1524199a98d6c46d23824769808c0ce0c307c281))
* **deps:** update dependency zod to v4.6.6 ([#381](https://github.com/dimension-studios-inc/better-bull-board/issues/381)) ([4c3fed2](https://github.com/dimension-studios-inc/better-bull-board/commit/4c3fed2e398fece78b268583ab51c5dc478fdfa0))
* **deps:** update dependency zod to v4.6.7 ([#386](https://github.com/dimension-studios-inc/better-bull-board/issues/386)) ([0625a96](https://github.com/dimension-studios-inc/better-bull-board/commit/0625a962996fb651723356916c988f33d94cb4c7))
* **ui:** keep the keyboard focus outline on charts ([#385](https://github.com/dimension-studios-inc/better-bull-board/issues/385)) ([378fbb1](https://github.com/dimension-studios-inc/better-bull-board/commit/378fbb1a79619e4f2e541fd6b11f0c1372cf2633))
