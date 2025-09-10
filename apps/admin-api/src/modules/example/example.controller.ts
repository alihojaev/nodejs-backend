import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AccessType, HasAccess, HasPermission, PermissionType, PermissionGuard } from '@core/auth';
import { ExampleDictService } from '@core/example/example.service';
import { ExampleDictDto } from '@core/example/example.dto';
 

@Controller('api/example')
@UseGuards(AuthGuard('jwt'), PermissionGuard)
@HasPermission(PermissionType.EXAMPLE)
export class ExampleController {
  constructor(private readonly service: ExampleDictService) {}

  @Get()
  @HasAccess(AccessType.READ)
  search(@Query('query') query: string | undefined, @Query('page') page = 0, @Query('size') size = 20) {
    return this.service.searchPageable(query, Number(page), Number(size));
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.service.getById(id);
  }

  @Post()
  @HasAccess(AccessType.CREATE)
  async save(@Body() dto: ExampleDictDto) {
    const id = await this.service.save(dto);
    return { id };
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: ExampleDictDto) {
    const savedId = await this.service.update(id, dto);
    return { id: savedId };
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    await this.service.delete(id);
    return { success: true };
  }
}


