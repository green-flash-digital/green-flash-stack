export type TurboCacheEnv = {
  TURBO_CACHE: R2Bucket;
  TURBO_TOKEN: string;
};

export type AppEnv = { Bindings: TurboCacheEnv };
