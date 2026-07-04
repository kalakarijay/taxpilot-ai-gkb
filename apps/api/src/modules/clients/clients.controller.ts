import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UsePipes } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ClientsService } from './clients.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { createClientSchema, updateClientSchema, Role, type CreateClientInput, type UpdateClientInput } from '@taxpilot/shared';

@ApiTags('clients')
@ApiBearerAuth()
@Controller('clients')
export class ClientsController {
  constructor(private readonly clients: ClientsService) {}

  @Get()
  @ApiOperation({ summary: 'List clients (paginated, searchable)' })
  list(@CurrentUser('orgId') orgId: string, @Query('search') search?: string, @Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    return this.clients.list(orgId, { search, page: page ? +page : undefined, pageSize: pageSize ? +pageSize : undefined });
  }

  @Get(':id')
  findOne(@CurrentUser('orgId') orgId: string, @Param('id') id: string) {
    return this.clients.findOne(orgId, id);
  }

  @Post()
  @Roles(Role.MANAGER)
  @UsePipes(new ZodValidationPipe(createClientSchema))
  create(@CurrentUser('orgId') orgId: string, @Body() body: CreateClientInput) {
    return this.clients.create(orgId, body);
  }

  @Patch(':id')
  @Roles(Role.MANAGER)
  update(@CurrentUser('orgId') orgId: string, @Param('id') id: string, @Body(new ZodValidationPipe(updateClientSchema)) body: UpdateClientInput) {
    return this.clients.update(orgId, id, body);
  }

  @Delete(':id')
  @Roles(Role.PARTNER)
  remove(@CurrentUser('orgId') orgId: string, @Param('id') id: string) {
    return this.clients.remove(orgId, id);
  }
}
