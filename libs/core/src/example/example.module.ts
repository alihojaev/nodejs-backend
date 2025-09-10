import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExampleDictEntity } from './example.entity';
import { ExampleDictService } from './example.service';

@Module({
  imports: [TypeOrmModule.forFeature([ExampleDictEntity])],
  providers: [ExampleDictService],
  exports: [ExampleDictService, TypeOrmModule],
})
export class ExampleModule {}


