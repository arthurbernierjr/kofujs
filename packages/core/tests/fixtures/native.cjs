// Native JS class semantics cannot be exercised by a compiled blueprint alone.
module.exports = Base => class NativeRow extends Base {
  constructor(props) {
    super(props)
    this.state = { label: props.label, count: 0 }
  }

  state() {
    throw new Error('An assigned state object takes precedence')
  }

  komponentGenesis() {
    this.props.record(this.state.label)
  }
}
