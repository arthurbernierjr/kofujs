// Native JS class semantics cannot be exercised by a compiled blueprint alone.
// NativeRow subclasses the supplied base so the test runs against the current runtime.
// Example    const Row = nativeRow(Komponent)
module.exports = Base => class NativeRow extends Base {
  // constructor assigns state after super. Example    new Row({label: 'Milk', record})
  constructor(props) {
    super(props)
    this.state = { label: props.label, count: 0 }
  }

  // state is a deliberate trap. Calling Row.prototype.state() would overwrite assigned data.
  state() {
    throw new Error('An assigned state object takes precedence')
  }

  // komponentGenesis reports the initialized label. Example    record('Milk') runs once.
  komponentGenesis() {
    this.props.record(this.state.label)
  }
}
