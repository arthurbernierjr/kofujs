// Native subclass and JSX are intentional here. This is the original consumer API.
const { Komponent, h } = require('kofujs')

class LegacyCounter extends Komponent {
  constructor(props) {
    super(props)
    this.state = { clicks: 0, label: props.label }
    this.styles = this.setStyles({ button: { color: 'gold' } })
    this.increment = this.increment.bind(this)
  }

  komponentGenesis() {
    this.props.record('genesis')
  }

  komponentDidMount() {
    this.props.record('mount')
  }

  increment() {
    this.setState({ clicks: this.state.clicks + 1 }, true)
  }

  present() {
    this.props.record('present', this)
    return <button className={this.styles.classes.button} onClick={this.increment}>
      {this.state.label + ' ' + this.state.clicks}
    </button>
  }
}

module.exports = LegacyCounter
