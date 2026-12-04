---
firstRecorded: 2026-02-12
---

# nest.js 专题

中文文档：[https://docs.nestjs.com/](https://docs.nestjs.com/)
CSDN文档：[小满 nest.js 专题](https://blog.csdn.net/qq1195566313/category_11844396.html?spm=1001.2014.3001.5482)
他人笔记：[笔记](https://lijing-2008.gitlab.io/coderli-vitepress/backend/nestjs/NestJS%E5%9F%BA%E7%A1%80/1.%E4%B9%9D%E5%A4%A7%E6%A0%B8%E5%BF%83%E6%A6%82%E5%BF%B5.html)

```bash
# 安装 nestjs  cli
npm install -g @nestjs/cli
nest --help // 查看 nestjs  cli 帮助文档
// eg: nest generate module use // 生成 use 模块
```

## npx nest generate

nest g resource user --no-spec // 生成 user CRUD模块，不生成 spec 文件
nest g dto user // 生成 user dto 模块  
nest g vo user // 生成 user vo 模块
nest g dto user/update // 生成 user update dto 模块
nest g guard user // 生成 user guard 模块

nest g decorator serialize-options --flat // 生成 serialize-options 自定义装饰器模块
nest g interceptor class-serializer --flat --no-spec // 生成 class-serializer 自定义拦截器模块

### dto

这时候可以用 @nestjs/mapped-types 的 PartialType、PickType、OmitType、IntersectionType 来避免重复。
PickType 是从已有 dto 类型中取某个字段。
OmitType 是从已有 dto 类型中去掉某个字段。
PartialType 是把 dto 类型变为可选。
IntersectionType 是组合多个 dto 类型。
以上这些方法不仅可以继承 dto，还可以继承entity。dto中可以加入一些class-validator的装饰器校验。
```javascript
import { IntersectionType, OmitType, PartialType, PickType } from '@nestjs/mapped-types';
import { CreateAaaDto } from "./create-aaa.dto";
import { XxxDto } from './xxx.dto';

export class UpdateAaaDto extends IntersectionType(
    PickType(CreateAaaDto, ['name', 'age']), 
    PartialType(OmitType(XxxDto, ['yyy']))
) {

}
```

### vo

nest 里可以直接复用 entity 作为 vo。以下方法作用可以直接new class (VO) 并赋值。不需要手动一个个赋值。

```javascript
constructor(partial: Partial<UserVo>) {
    Object.assign(this, partial);
}
```

在controller中接受request用dto，然后在service中用vo返回。

```javascript
后端系统中常见 entity、vo、dto 三种对象，vo 是用来封装返回的响应数据的。

但是 Nest 文档里并没有提到 vo 对象，因为完全可以用 entity 来代替。

entity 里加上 @Exclude 可以排除某些字段、@Expose 可以增加一些派生字段、@Transform 可以对已有字段的序列化结果做修改。

然后在 cotnroller 上加上 ClassSerializerInterceptor 的 interceptor，还可以用 @SerializeOptions 来添加 options（排除所有字段只返回@Expose 装饰的字段）。

它的底层是基于 class-transfomer 包来实现的，拿到响应对象，plainToClass 拿到 class，然后根据 class 的装饰器再 classToPlain 创建序列化的对象。

swagger 的 @ApiResponse 也完全可以用 entity 来代替 vo，在想排除的字段加一下 @ApiHideProperty 就好了。
```

### 87. 手写序列化Entity 拦截器：Metadata 反射机制 的应用实例。装饰器负责“存”，拦截器负责“取”和“用”。

```javascript
// 生产者： 存（装饰器nest g decorator serialize-options ）
export const CLASS_SERIALIZER_OPTIONS = 'class_serializer:options';
export const SerializeOptions = (options: ClassTransformOptions) =>
    SetMetadata(CLASS_SERIALIZER_OPTIONS, options);
// 消费者：取（拦截器nest g interceptor class-serializer ）
@Inject(Reflector) // 注入 Reflector 服务
protected readonly reflector: Reflector;

protected getContextOptions(
    context: ExecutionContext,
  ): ClassTransformOptions | undefined {
    // reflector.getAllAndOverride 方法会先从方法上取，再从类上取。
    return this.reflector.getAllAndOverride(CLASS_SERIALIZER_OPTIONS, [
      context.getHandler(), // 先从方法上取，优先
      context.getClass(), // 再从类上取
    ]);
  }

// import { UseInterceptors, ClassSerializerInterceptor, SerializeOptions, HttpStatus } from '@nestjs/common';
// import { ClassSerializerInterceptor } from 'src/class-serializer.interceptor';
// 消费者用（拦截器）controller 上添加装饰器 不需要从@nestjs/common 引入,而是从src/class-serializer.interceptor 引入
@SerializeOptions({
  // strategy: 'excludeAll'
})
@UseInterceptors(ClassSerializerInterceptor)
```

### 全局变量config

nestjs 里可以用 @nestjs/config 来管理全局变量, 封装配置
```bash
# 安装 @nestjs/config 模块
npm install @nestjs/config
import { ConfigModule } from '@nestjs/config';
ConfigModule.forRoot({
    isGlobal: true,
    envFilePath: 'src/.env'
}),
# 如果用了 .env 文件，需要保证它在 src 下，并且要在 nest-cli.json 里配置 assets 和 watchAssets，不然 build 的时候不会复制到 dist 下
# 如果你用到了 .env 文件或者 yaml 等文件来配置，需要在 nest-cli.json 里配置下 assets 和 watchAssets 。

```

### typeORM 管理数据

```bash
# 1. 安装 typeORM 模块
npm install @nestjs/typeorm typeorm mysql2
```

**2. 配置 typeORM**（`nest g module typeorm`）

```javascript
import { TypeOrmModule } from '@nestjs/typeorm';
TypeOrmModule.forRoot({
    type: 'mysql',
    host: 'localhost',
    port: 3306,
    username: 'root',
    password: '123456',
    database: 'test',
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
    synchronize: true,
}),
```

**3. 配置 entity**（`nest g entity user`）

```javascript
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column()
    age: number;
}
```

**4. 配置 repository 或者 EntityManager**

```javascript
import { Repository } from 'typeorm';
import { User } from './user.entity';
@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
    ) {}
}
// import { InjectEntityManager } from '@nestjs/typeorm';
// export class UserService {
//     constructor(
//         @InjectEntityManager()
//         private entityManager: EntityManager,
//     ) {}
// }
```

**5. 配置 service**（`nest g service user`）

```javascript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
    ) {}

    async findAll(): Promise<User[]> {
        return this.userRepository.find();
    }
}
```

**6. 配置 controller**

```javascript
import { Controller, Get } from '@nestjs/common';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Get()
    findAll(): Promise<User[]> {
        return this.userService.findAll();
    }
}
```

### redis 缓存

```javascript
# 安装 redis 模块
npm install @nestjs/redis redis
# 1. 在 RedisModule 创建连接 redis 的 provider，导出 RedisService，并把这个模块标记为 @Global 模块
import { Global, Module } from '@nestjs/common';
import { createClient } from 'redis';
import { RedisService } from './redis.service';

@Global()
@Module({
  providers: [
    RedisService,
    {
      provide: 'REDIS_CLIENT',
      async useFactory() {
        const client = createClient({
            socket: {
                host: 'localhost',
                port: 6379
            }
        });
        await client.connect();
        return client;
      }
    }
  ],
  exports: [RedisService]
})
export class RedisModule {}

# 2. 然后在 RedisService 里注入 REDIS_CLIENT，并封装一些方法
import { Inject, Injectable } from '@nestjs/common';
import { RedisClientType } from 'redis';
@Injectable()
export class RedisService {
    @Inject('REDIS_CLIENT') 
    private redisClient: RedisClientType;
    async get(key: string) {
        return await this.redisClient.get(key);
    }
    async set(key: string, value: string | number, ttl?: number) {
        await this.redisClient.set(key, value);
        if(ttl) {
            await this.redisClient.expire(key, ttl);
        }
    }
}
```

### SSE

```javascript
// 后端采用 @sse装饰器标识请求方法，采用observer.next 返回数据
@Sse('stream2')
stream2() {
const childProcess = exec('tail -f ./log');
return new Observable((observer) => {
    childProcess.stdout.on('data', (msg) => {
    observer.next({ data: { msg: msg.toString() }});
    })
});
}
// 前端采用 const enventSource = new EventSource('http://localhost:300/stream2')
// eventSource.onmessage = ({data})=>{}

```

### minio 存储

```javascript
// # 1. 安装 minio 模块
// npm install @nestjs/minio minio
// # 2. 配置 minio (nest g module minio)
import { Module, Global } from '@nestjs/common';
import * as Minio from 'minio';

@Global()
@Module({
  providers: [
    {
      provide: 'MINIO_CLIENT',
      useFactory: () => {
        return new Minio.Client({
          endPoint: 'localhost',
          port: 9000,
          useSSL: false,
          accessKey: 'jkE2p71GduKwb0kenfPw',
          secretKey: '1eFpAjr95XKubRvSgNeP0Wyp2iTWKi0TPEyz8xF1',
        });
      },
    },
  ],
  exports: [MinioModule],
})
export class MinioModule {}
# 3. 配置 minio service (nest g service minio)
@Controller('minio')
export class MinioService {
    @Inject('MINIO_CLIENT')
    private minioClient: Minio.Client;

    // 前端上传文件到 minio 存储, 返回 presignedUrl, 客户端可以直接上传文件到这个 presignedUrl
    // 只要在服务端做预签名，前端就可以不用 accessKey 实现文件上传
    // 1. 前端调用presignedUrl获取预签名URL，2. 然后再调用fetch(URL, {method: 'PUT', body: file})上传文件
    @Get('presignedUrl')
    async presignedUrl(@Query('objectName') objectName: string) {
        const presignedUrl = await this.minioClient.presignedPutObject('test-bucket', objectName, 60 * 5);
        return presignedUrl;
    }
  // 服务端上传文件到 minio 存储
  @Get('test')
  async test() {
      try {
        await this.minioClient.fPutObject('test-bucket', 'hello.json', './package.json');
        return 'http://localhost:9000/test-bucket/hello.json';
      } catch(e) {
        console.log(e);
        return '上传失败';
      }
    }
  }
```

### 大文件下载

```javascript
// 1. 正常下载：通过node的fs模块readFileSync读取文件，通过header指定文件名，Content-Disposition表示返回的【内联】预览还是【附件】下载（response.headers.Content-Length: 1234, 表示附件大小也表示下载完了）
@Header('Content-Disposition', `attachment; filename="guang.json"`)
download(@Res() res: Response) {
    const content = fs.readFileSync('package.json');
    res.end(content);
}
// 2. 如果文件太大可以用流式返回就是http 的responese.headers.transfer-encoding:chunked, 成块返回
@Get('download2')
@Header('Content-Disposition', `attachment; filename="guang.json"`)
download2(@Res() res: Response) {
    const stream = fs.createReadStream('package.json');
    stream.pipe(res);
}
// 3. 现在的流式下载推荐nest封转的api处理（Content-Type 默认是 application/octet-stream 二进制流）
@Get('download3')
download3() {
    const stream = fs.createReadStream('package.json');
    return new StreamableFile(stream, {
      disposition: `attachment; filename="guang.json"`
    });
}
```

### Excel导入导出

<!-- 1.  采用npm install --save exceljs
2. workbook（工作簿） > worksheet（工作表） > row（行） > cell（列）这样的层级关系。
new Workbook().xlsx.redaFile('./data.xlsx').eachSheel((sheel, index)=>{sheet.each.Row().eachCell()})
3. sheet.getSheetValues()可以直接拿到值，addWorkSheet() addRows()等添加方法 -->

### 国际化

1. nest 里我们用 nestjs-i18n 这个包，在 AppModule 里引入 I18nModule，指定资源包的路径，resolver（取 lang 配置的方式）
```javascript
@Module({
  imports: [
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loaderOptions: {
        path: path.join(__dirname, '/i18n/'),
        watch: true,
      },
      // 1. 检查 URL 查询参数: ?lang=xx 或 ?l=xx
      //   ↓ (如果没找到)
      // 2. 检查请求头: x-custom-lang: xx
      //   ↓ (如果没找到)
      // 3. 检查 Cookie: lang=xx
      //   ↓ (如果没找到)
      // 4. 检查 Accept-Language 请求头
      //   ↓ (如果都没找到)
      // 5. 使用 fallbackLanguage: 'en' (默认语言)
      resolvers: [
        new QueryResolver(["lang", "l"]),
        new HeaderResolver(["x-custom-lang"]),
        new CookieResolver(['lang']),
        AcceptLanguageResolver,
      ]
    }),
    UserModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
// test: 
// # 访问中文版本
// curl http://localhost:3000/?lang=zh
// # 访问英文版本
// curl http://localhost:3000/?lang=en
// curl -H "x-custom-lang: zh" http://localhost:3000/
// curl -H "Cookie: lang=zh" http://localhost:3000/
```

## 从111～139 会议项目

### 微服务架构

```javascript
1. 微服务间通过TCP通信，使用  @nestjs/microservices 包
2. 子服务 @MessagePattern 声明的方法，主服务要用 send 方法调用（会有回调返回）。而 微服务使用 @EventPattern 声明的方法，嗲用要用 emit 方法调用（单项通知，无回调）
```

### Monorepo 管理微服务

```javascript
nest g app project-name //项目就会变成monorepo，在apps下保存多个nest应用（）
nest g lib project-common // 创建 library 多个项目可能有公共代码，library 保存在 libs 目录下，和 apps 一样可以有多个
// npm run start:dev 默认为第一个应用
// npm run start:dev project-name (nest-cli.json)
// npm run build project-name (指定构建配置在tsconfig.app.json下的outDir)

```

### Etcd 配置中心/注册中心（服务注册、服务发现）
