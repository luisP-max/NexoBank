import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Cuenta } from './entities/cuenta.entity.js';
import { Repository } from 'typeorm';
import { Transaccion } from './entities/transaccion.entity.js';
import { DataSource } from 'typeorm';

@Injectable()
export class CuentasService {
    constructor(
        @InjectRepository(Cuenta)
        private cuentasRepository: Repository<Cuenta>,
        @InjectRepository(Transaccion)
        private transaccionesRepository: Repository<Transaccion>,
        private dataSource: DataSource,
    ) {}

    obtenerTodas(): Promise<Cuenta[]> {
        return this.cuentasRepository.find({ order: { id: 'ASC' } });
    }

    obtenerHistorial(): Promise<Transaccion[]> {
        return this.transaccionesRepository.find({ order: { fecha: 'DESC'} });
    }

    async depositar(numeroCuenta: string, monto: number, descripcion?: string) {
        if (monto <= 0) throw new BadRequestException('El monto debe ser mayor a $0 COP');

        return this.dataSource.transaction(async (manager) => {
            const cuenta = await manager.findOne(Cuenta, { where: { numeroCuenta } });
            if (!cuenta) throw new NotFoundException('Cuenta no encontrada');

            const nuevoSaldo = Number(cuenta.saldo) + Number(monto);
            cuenta.saldo = nuevoSaldo.toFixed(2);
            await manager.save(cuenta);

            const mov = manager.create(Transaccion, {
                cuentaDestinoId: cuenta.id,
                tipo: 'DEPOSITO',
                monto: Number(monto).toFixed(2),
                moneda: 'COP',
                saldoPosterior: cuenta.saldo,
                descripcion: descripcion || 'consignacion en efectivo',
            });
            await manager.save(mov);

            return { mensaje: 'Deposito exitoso', cuenta, transaccion: mov };    
        })
    }

    async retirar(numeroCuenta: string, monto: number, descripcion?: string) {
        if (monto <= 0) throw new BadRequestException('el monto debe ser mayot a $0 COP');

        return this.dataSource.transaction(async (manager) => {
            const cuenta = await manager.findOne(Cuenta, {where: { numeroCuenta } });
            if (!cuenta) throw new NotFoundException('cuenta no encontrada');

            const disponible = Number(cuenta.saldo) + Number(cuenta.limiteSobregiro);
            if (monto > disponible) {
                throw new BadRequestException('fondos insuficiente (superar el saldo y sobregiro disponible');
            }

            const nuevoSaldo = Number(cuenta.saldo) - Number(monto);
            cuenta.saldo = nuevoSaldo.toFixed(2);
            await manager.save(cuenta);

            const mov = manager.create(Transaccion, {
                cuentaOrigenId: cuenta.id,
                tipo: 'RETIRO',
                monto: Number(monto).toFixed(2),
                moneda: 'COP',
                saldoPosterior: cuenta.saldo,
                descripcion: descripcion || 'retiro en cajero/oficina',
            });
            await manager.save(mov);

            return { mensaje: 'retiro exitoso', cuenta, transaccion: mov };
        });
    }

    async transferir(origenNum: string, destinoNum: string, monto: number, descripcion?: string) {
        if (monto <= 0) throw new BadRequestException('el monto debe ser mayor a $0 COP');
        if (origenNum === destinoNum) throw new BadRequestException ('no puedes transferir a la misma cuenta');

        return this.dataSource.transaction(async (manager) => {
            const origen = await manager.findOne(Cuenta, { where: { numeroCuenta: origenNum} });
            const destino = await manager.findOne(Cuenta, { where: {numeroCuenta: destinoNum} });

            if (!origen || !destino) throw new NotFoundException('cuenta origen o destino no encontrada');

            const disponible = Number(origen.saldo) + Number(origen.limiteSobregiro);
            if (monto > disponible) {
                throw new BadRequestException('fondos insuficientes en la cuenta de origen');
            }

            origen.saldo = (Number(origen.saldo) - Number(monto)).toFixed(2);
            destino.saldo = (Number(destino.saldo) + Number(monto)).toFixed(2);

            await manager.save([origen, destino]);

            const mov = manager.create(Transaccion, {
                cuentaOrigenId: origen.id,
                cuentaDestinoId: destino.id,
                tipo: 'TRANSFERENCIA',
                monto: Number(monto).toFixed(2),
                moneda: 'COP',
                saldoPosterior: origen.saldo,
                descripcion: descripcion || `transferencia a cuenta ${destinoNum}`,
            });
            await manager.save(mov);

            return { mensaje: 'transferencia exitosa', origen, destino, transaccion: mov };
        });
    }
}
