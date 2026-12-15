// Native subclass and JSX are intentional here. This is the original consumer API.
const { Komponent, h } = require('../generated/legacy-api.cjs')

// LegacyCounter freezes the original lifecycle and JSX behavior for comparison.
// Example    mount this counter, click once and compare the event log with Kofu.
class LegacyCounter extends Komponent {
  // constructor initializes independent click counts. Example    new LegacyCounter(props)
  constructor(props) {
    super(props)
    this.state = { clicks: 0, label: props.label }
    this.styles = this.setStyles({ button: { color: 'gold' } })
    this.increment = this.increment.bind(this)
  }

  // komponentGenesis records initialization before mounting. Example    record('genesis')
  komponentGenesis() {
    this.props.record('genesis')
  }

  // komponentDidMount records attachment to the DOM. Example    record('mount')
  komponentDidMount() {
    this.props.record('mount')
  }

  // increment requests a render and preserves the preceding state. Example    counter.increment()
  increment() {
    this.setState({ clicks: this.state.clicks + 1 }, true)
  }

  // present returns a clickable button. Example    counter.present() includes the current count.
  present() {
    this.props.record('present', this)
    return <button className={this.styles.classes.button} onClick={this.increment}>
      {this.state.label + ' ' + this.state.clicks}
    </button>
  }
}

module.exports = LegacyCounter
