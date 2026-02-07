pragma solidity ^0.4.24;

contract DappToken67 {
    //name
    string public name = "DappToken67";
    //symbol
    string public symbol = "Dapp67";
    //standard
    string public standard = "DappToken67 v1.0";
    uint256 public totalSupply;

    //events
    event Transfer(
        address indexed _from,
        address indexed _to,
        uint256 _value
    );
    event Approval(
        address indexed _owner,
        address indexed _spender,
        uint256 _value
    );

    mapping (address => uint256) public balanceOf;
    mapping (address => mapping(address => uint256)) public allowance;

    function DappToken67 (uint256 _initialSupply) public {
        balanceOf[msg.sender] = _initialSupply; 
        
        totalSupply = _initialSupply;

    }

    //transfer function
    function transfer(address _to, uint256 _value) public returns (bool success) {
        require(balanceOf[msg.sender] >= _value);

        balanceOf[msg.sender] -= _value;
        balanceOf[_to] += _value;
        //transfer event
        emit Transfer(msg.sender, _to, _value);
        return true;
    }

    //approve
    function approve(address _spender, uint256 _value) public returns(bool success){
        //allowance 
        allowance[msg.sender][_spender] = _value;

        //approval event
        emit Approval(msg.sender, _spender, _value);
        
        return true;
    }

    //transferFrom
    function transferFrom(address _from, address _to, uint256 _value) public returns (bool success){
        require(_value <= balanceOf[_from]);
        require(_value <= allowance[_from][msg.sender]);

        balanceOf[_from] -= _value;
        balanceOf[_to] += _value;

        allowance[_from][msg.sender] -= _value;
        
        //transfer event
        emit Transfer(_from, _to, _value);

        return true;
    }

}