    import React, { useState } from 'react'
    import './App.css'

    const App = () => {
    const [loading, setLoading] = useState(false)
    const [paginaActual, setPaginaActual] = useState(1)
    const [filasPorPagina] = useState(12)
    
    const [formData, setFormData] = useState({
        nombre: '',
        montoSolicitado: 70000,
        tasa: 25,
        plazo: 36,
        comisionApertura: 1,
        capacidadPago: 70000
    })

    const [resultados, setResultados] = useState(null)
    const [tablaAmortizacion, setTablaAmortizacion] = useState([])
    const [fechaElaboracion, setFechaElaboracion] = useState('')

    const IVA = 0.16

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData({
        ...formData,
        [name]: name === 'nombre' ? value : parseFloat(value)
        })
    }

    const formatMoney = (value) => {
        return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
        }).format(value)
    }

    const calcularMontoAutorizado = (montoSolicitado, capacidadPago, plazo, tasa) => {
        const pagoMensualMaximo = capacidadPago * 0.3
        const tasaMensual = (tasa / 100) / 12
        const factor = Math.pow(1 + tasaMensual, plazo)
        const montoMaximoCapacidad = pagoMensualMaximo / ((tasaMensual * factor) / (factor - 1))
        return Math.min(montoSolicitado, montoMaximoCapacidad)
    }

    const realizarCalculo = () => {
        const ahora = new Date()
        const fecha = ahora.toLocaleDateString('es-MX', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
        })
        setFechaElaboracion(fecha)
        setPaginaActual(1)
        
        let { nombre, montoSolicitado, tasa, plazo, comisionApertura, capacidadPago } = formData
        
        const montoAutorizado = calcularMontoAutorizado(montoSolicitado, capacidadPago, plazo, tasa)
        const montoOtorgado = montoAutorizado
        const montoReducido = montoOtorgado < montoSolicitado
        
        const comisionSinIVA = montoOtorgado * (comisionApertura / 100)
        const comisionIVA = comisionSinIVA * IVA
        const comisionTotal = comisionSinIVA + comisionIVA
        const totalFinanciar = montoOtorgado + comisionTotal
        const pagoCapital = totalFinanciar / plazo
        const tasaMensual = (tasa / 100) / 12
        
        const primerInteres = totalFinanciar * tasaMensual
        const primerPagoFijo = pagoCapital + primerInteres
        const pagoPorMil = (primerPagoFijo / totalFinanciar) * 1000
        
        let saldoInsoluto = totalFinanciar
        let totalPagado = 0
        let totalIntereses = 0
        let totalIVAIntereses = 0
        const tabla = []

        for (let mes = 1; mes <= plazo; mes++) {
        const interes = saldoInsoluto * tasaMensual
        const ivaInteres = interes * IVA
        const pagoFijoMensual = pagoCapital + interes
        const pagoTotal = pagoFijoMensual + ivaInteres
        
        totalPagado += pagoTotal
        totalIntereses += interes
        totalIVAIntereses += ivaInteres
        
        tabla.push({
            mes,
            saldoInicial: saldoInsoluto,
            pagoCapital: pagoCapital,
            interes: interes,
            pagoFijoMensual: pagoFijoMensual,
            ivaInteres: ivaInteres,
            pagoTotal: pagoTotal,
            saldoFinal: saldoInsoluto - pagoCapital,
            interesAcumulado: totalIntereses,
            ivaAcumulado: totalIVAIntereses,
            pagadoAcumulado: totalPagado
        })
        
        saldoInsoluto -= pagoCapital
        }

        const montoTotalConIntereses = totalPagado
        const relacionPago = montoTotalConIntereses / totalFinanciar
        const años = plazo / 12
        const CAT = (Math.pow(relacionPago, 1 / años) - 1) * 100

        setResultados({
        nombre: nombre || 'Cliente no especificado',
        montoSolicitado: montoSolicitado,
        montoAutorizado: montoOtorgado,
        montoReducido: montoReducido,
        capacidadPago: capacidadPago,
        comisionTotal,
        totalFinanciar,
        plazo,
        tasa,
        pagoPorMil: pagoPorMil,
        totalPagado,
        totalIntereses,
        totalIVAIntereses,
        CAT: CAT,
        pagoMensualEstimado: primerPagoFijo
        })
        
        setTablaAmortizacion(tabla)
    }

    const calcularSimulacion = (e) => {
        e.preventDefault()
        setLoading(true)
        setTimeout(() => {
        realizarCalculo()
        setLoading(false)
        }, 300)
    }

    const limpiarFormulario = () => {
        setFormData({
        nombre: '',
        montoSolicitado: 70000,
        tasa: 25,
        plazo: 36,
        comisionApertura: 1,
        capacidadPago: 70000
        })
        setResultados(null)
        setTablaAmortizacion([])
        setFechaElaboracion('')
        setPaginaActual(1)
    }

    // Paginación
    const indexUltimo = paginaActual * filasPorPagina
    const indexPrimero = indexUltimo - filasPorPagina
    const datosPagina = tablaAmortizacion.slice(indexPrimero, indexUltimo)
    const totalPaginas = Math.ceil(tablaAmortizacion.length / filasPorPagina)

    const cambiarPagina = (numero) => {
        setPaginaActual(numero)
        window.scrollTo({ top: 800, behavior: 'smooth' })
    }

    return (
        <div className="container">
        <div className="header">
            <h1>Crédito Personal Banamex</h1>
            <h2>Simulador de financiamiento | Amortización constante</h2>
        </div>

        <form onSubmit={calcularSimulacion} className="formulario">
            <div className="form-section">
            <h3>Datos del crédito</h3>
            
            <div className="input-group">
                <label>Nombre del cliente</label>
                <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Nombre completo"
                />
            </div>

            <div className="input-group">
                <label>Monto solicitado (MXN)</label>
                <input
                type="number"
                name="montoSolicitado"
                value={formData.montoSolicitado}
                onChange={handleChange}
                step="1000"
                min="1000"
                required
                />
            </div>

            <div className="input-group warning">
                <label>Capacidad de pago (ingreso mensual)</label>
                <input
                type="number"
                name="capacidadPago"
                value={formData.capacidadPago}
                onChange={handleChange}
                step="1000"
                min="0"
                required
                />
                <small>El monto autorizado puede variar según la capacidad de pago del cliente</small>
            </div>

            <div className="input-group">
                <label>Comisión por apertura</label>
                <select name="comisionApertura" value={formData.comisionApertura} onChange={handleChange}>
                <option value="0">0% - Top Up (sin comisión)</option>
                <option value="1">1%</option>
                <option value="2">2%</option>
                <option value="3">3%</option>
                <option value="4">4%</option>
                <option value="5">5%</option>
                </select>
                <small>La comisión incluye IVA</small>
            </div>

            <div className="input-group">
                <label>Plazo del financiamiento</label>
                <select name="plazo" value={formData.plazo} onChange={handleChange}>
                <option value="12">12 meses (1 año)</option>
                <option value="24">24 meses (2 años)</option>
                <option value="36">36 meses (3 años)</option>
                <option value="48">48 meses (4 años)</option>
                <option value="60">60 meses (5 años)</option>
                </select>
            </div>

            <div className="input-group">
                <label>Tasa de interés anual (%)</label>
                <input
                type="number"
                name="tasa"
                value={formData.tasa}
                onChange={handleChange}
                step="0.1"
                min="0"
                required
                />
                <small>Tasa referencial sujeta a evaluación crediticia</small>
            </div>
            </div>

            <div className="button-group">
            <button type="button" className="btn-limpiar" onClick={limpiarFormulario}>
                Limpiar
            </button>
            <button type="submit" className="btn-cotizar" disabled={loading}>
                {loading ? (
                <>
                    <span className="loading-spinner"></span>
                    Calculando...
                </>
                ) : (
                'Cotizar'
                )}
            </button>
            </div>
        </form>

        {resultados && (
            <>
            <div className="info-cliente">
                <div className="fecha-elaboracion">
                Fecha de elaboración: {fechaElaboracion}
                </div>
                <div className="info-grid">
                <div className="info-item">
                    <span className="label">Cliente</span>
                    <span className="value">{resultados.nombre}</span>
                </div>
                <div className="info-item">
                    <span className="label">Monto solicitado</span>
                    <span className="value">{formatMoney(resultados.montoSolicitado)}</span>
                </div>
                <div className="info-item highlight">
                    <span className="label">Monto autorizado</span>
                    <span className="value">{formatMoney(resultados.montoAutorizado)}</span>
                </div>
                {resultados.montoReducido && (
                    <div className="info-item warning-message">
                    <span className="label">Nota</span>
                    <span className="value">Monto reducido por capacidad de pago</span>
                    </div>
                )}
                <div className="info-item">
                    <span className="label">Ingreso mensual</span>
                    <span className="value">{formatMoney(resultados.capacidadPago)}</span>
                </div>
                <div className="info-item">
                    <span className="label">Plazo</span>
                    <span className="value">{resultados.plazo} meses</span>
                </div>
                <div className="info-item">
                    <span className="label">Tasa de interés</span>
                    <span className="value">{resultados.tasa}% anual</span>
                </div>
                <div className="info-item">
                    <span className="label">Comisión por apertura</span>
                    <span className="value">{formatMoney(resultados.comisionTotal)}</span>
                </div>
                <div className="info-item">
                    <span className="label">Total a financiar</span>
                    <span className="value">{formatMoney(resultados.totalFinanciar)}</span>
                </div>
                <div className="info-item">
                    <span className="label">Pago por cada mil pesos</span>
                    <span className="value">{formatMoney(resultados.pagoPorMil)}</span>
                </div>
                <div className="info-item highlight-cat">
                    <span className="label">CAT (Costo Anual Total)</span>
                    <span className="value">{resultados.CAT.toFixed(2)}%</span>
                </div>
                <div className="info-item">
                    <span className="label">Pago mensual estimado</span>
                    <span className="value">{formatMoney(resultados.pagoMensualEstimado)}</span>
                </div>
                </div>
            </div>

            <div className="tabla-wrapper">
                <h3>Tabla de amortización</h3>
                <div className="tabla-scroll">
                <table className="tabla-amortizacion">
                    <thead>
                    <tr>
                        <th>Mes</th>
                        <th>Saldo inicial</th>
                        <th>Amortización</th>
                        <th>Interés</th>
                        <th>IVA 16%</th>
                        <th>Pago mensual</th>
                        <th>Saldo final</th>
                        <th>Interés acum.</th>
                    </tr>
                    </thead>
                    <tbody>
                    {datosPagina.map((item) => (
                        <tr key={item.mes}>
                        <td className="centro">{item.mes}</td>
                        <td className="derecha">{formatMoney(item.saldoInicial)}</td>
                        <td className="derecha">{formatMoney(item.pagoCapital)}</td>
                        <td className="derecha">{formatMoney(item.interes)}</td>
                        <td className="derecha">{formatMoney(item.ivaInteres)}</td>
                        <td className="derecha total-cell">{formatMoney(item.pagoTotal)}</td>
                        <td className="derecha">{formatMoney(Math.max(0, item.saldoFinal))}</td>
                        <td className="derecha">{formatMoney(item.interesAcumulado)}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                </div>
                
                {/* Paginación */}
                {totalPaginas > 1 && (
                <div className="paginacion">
                    <button 
                    onClick={() => cambiarPagina(paginaActual - 1)}
                    disabled={paginaActual === 1}
                    className="btn-pagina"
                    >
                    Anterior
                    </button>
                    <span className="info-pagina">
                    Página {paginaActual} de {totalPaginas}
                    </span>
                    <button 
                    onClick={() => cambiarPagina(paginaActual + 1)}
                    disabled={paginaActual === totalPaginas}
                    className="btn-pagina"
                    >
                    Siguiente
                    </button>
                </div>
                )}
                
                <div className="notas">
                <p>Notas importantes</p>
                <ul>
                    <li>El IVA del 16% se aplica sobre los intereses generados cada período</li>
                    <li>El monto autorizado está limitado al 30% de la capacidad de pago mensual</li>
                    <li>La tasa de interés es referencial y se define en evaluación crediticia</li>
                    <li>Top Up no genera comisión por apertura (0%)</li>
                    <li>CAT calculado bajo metodología estándar para fines informativos</li>
                </ul>
                </div>
            </div>

            <div className="resumen-final">
                <h3>Resumen financiero</h3>
                <div className="resumen-grid">
                <div className="resumen-card">
                    <span className="label">Total de intereses</span>
                    <span className="value">{formatMoney(resultados.totalIntereses)}</span>
                </div>
                <div className="resumen-card">
                    <span className="label">Total de IVA</span>
                    <span className="value">{formatMoney(resultados.totalIVAIntereses)}</span>
                </div>
                <div className="resumen-card total">
                    <span className="label">Monto total del crédito</span>
                    <span className="value">{formatMoney(resultados.totalPagado)}</span>
                </div>
                </div>
            </div>
            </>
        )}
        </div>
    )
    }

    export default App