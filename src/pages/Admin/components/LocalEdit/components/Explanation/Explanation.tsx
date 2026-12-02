import './Explanation.css'

export const Explanation = () => {
  return (
    <div className="cmp-explanation">
      <div className="card">
        <img src="/single-selection.png" alt="Ejemplo de selección simple" />
        <div className="content">
          <h2>Edición simple</h2>
          <p className="text">
            Seleccione un registro para modificar sus datos individualmente.
          </p>
        </div>
      </div>
      <div className="card">
        <img
          src="/multiple-selection.png"
          alt="Ejemplo de selección múltiple"
        />
        <div className="content">
          <h2 className="multiple">Edición múltiple</h2>
          <p className="text">
            Seleccione dos o más registros para aplicar los mismos valores a
            todos ellos a la vez.
          </p>
          <p className="text">
            Además, en el formulario, la indicación{' '}
            <strong className="mix-indicator ui-xs">Varios</strong> señala que
            los registros tienen valores diferentes en ese campo. Revise todos
            los campos antes de confirmar los cambios.
          </p>
        </div>
      </div>
    </div>
  )
}
