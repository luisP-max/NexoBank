import { Body, Controller, Get, Post } from '@nestjs/common';
import { CuentasService } from './cuentas.service.js';

@Controller('cuentas')
export class CuentasController {
  constructor(private readonly cuentasService: CuentasService) {}

  @Get()
  listarCuentas() {
    return this.cuentasService.obtenerTodas();
  }

  @Get('historial')
  verHistorial() {
    return this.cuentasService.obtenerHistorial();
  }

  @Post('depositar')
  depositar(@Body() body: { numeroCuenta: string; monto: number; descripcion?: string;}) {
    return this.cuentasService.depositar(body.numeroCuenta, body.monto, body.descripcion);
  }

  @Post('retirar')
  retirar(@Body() body: { numeroCuenta: string; monto: number; descripcion?: string}) {
    return this.cuentasService.retirar(body.numeroCuenta, body.monto, body.descripcion);
  }
  
  @Post('transferir')
  transferir( @Body() body: { cuentaOrigen: string; cuentaDestino: string; monto: number; descripcion?: string;}) {
    return this.cuentasService.transferir(body.cuentaOrigen, body.cuentaDestino, body.monto, body.descripcion);
  }
}
