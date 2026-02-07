App = {
  web3Provider: null,
  contracts: {},
  account: "0x0",
  loading: false,
  tokenPrice: 1000000000000000, // in wei (0.001 ETH)
  tokensSold: 0,
  tokensAvailable: 750000,

  init: function () {
    console.log("App initialized...");
    return App.initWeb3();
  },

  initWeb3: function () {
    if (typeof window.ethereum !== "undefined") {
      App.web3Provider = window.ethereum;
      web3 = new Web3(window.ethereum);
      
      // Check if already connected to avoid multiple permission requests
      return window.ethereum.request({ method: 'eth_accounts' })
        .then(function(accounts) {
          if (accounts.length === 0) {
            // Only request permissions if not already connected
            return window.ethereum.request({ method: "eth_requestAccounts" });
          }
          return accounts;
        })
        .then(function() {
          // Log network ID for debugging
          return window.ethereum.request({ method: "eth_chainId" });
        })
        .then(function (chainId) {
          console.log("Connected to network ID:", parseInt(chainId, 16));
          return App.initContracts();
        })
        .catch(function(error) {
          console.error("MetaMask connection error:", error);
          return App.initContracts();
        });
    } else if (typeof web3 !== "undefined") {
      App.web3Provider = web3.currentProvider;
      web3 = new Web3(web3.currentProvider);
    } else {
      App.web3Provider = new Web3.providers.HttpProvider(
        "http://localhost:7545",
      );
      web3 = new Web3(App.web3Provider);
    }

    return App.initContracts();
  },

  initContracts: function () {
    $.getJSON("DappTokenSale67.json", function (DappTokenSale67) {
      App.contracts.DappTokenSale67 = TruffleContract(DappTokenSale67);
      App.contracts.DappTokenSale67.setProvider(App.web3Provider);
      App.contracts.DappTokenSale67.deployed().then(function (DappTokenSale67) {
        console.log("Dapp Token Sale Address:", DappTokenSale67.address);
      });
    }).done(function () {
      $.getJSON("DappToken67.json", function (DappToken67) {
        App.contracts.DappToken67 = TruffleContract(DappToken67);
        App.contracts.DappToken67.setProvider(App.web3Provider);
        App.contracts.DappToken67.deployed().then(function (DappToken67) {
          console.log("Dapp Token Address:", DappToken67.address);
        });
        return App.render();
      });
    });
  },

  // Note: Event listening removed to prevent Web3 compatibility issues
  // Events will be handled by re-rendering after transactions complete


  render: function () {
    if (App.loading) {
      return;
    }
    App.loading = true;

    var loader = $("#loader");
    var content = $("#content");
    loader.show();
    content.hide();

    // Load account data
    web3.eth.getAccounts(function (err, accounts) {
      if (err === null && accounts.length > 0) {
        App.account = accounts[0];
        $("#accountAddress").html("Your Account: " + App.account);
      }
    });

    // Load token sale contract
    App.contracts.DappTokenSale67
      .deployed()
      .then(function (instance) {
        DappTokenSale67instance = instance;
        return DappTokenSale67instance.tokenPrice();
      })
      .then(function (tokenPrice) {
        App.tokenPrice = tokenPrice;
        $(".token-price").html(
          web3.fromWei(App.tokenPrice, "ether").toNumber(),
        );
        return DappTokenSale67instance.tokensSold();
      })
      .then(function (tokensSold) {
        App.tokensSold = tokensSold.toNumber();
        $(".tokens-sold").html(App.tokensSold);
        $(".tokens-available").html(App.tokensAvailable);

        var progressPercent =
          (Math.ceil(App.tokensSold) / App.tokensAvailable) * 100;
        $("#progress").css("width", progressPercent + "%");

        // Load token contract
        App.contracts.DappToken67
          .deployed()
          .then(function (instance) {
            DappToken67instance = instance;
            return DappToken67instance.balanceOf(App.account);
          })
          .then(function (balance) {
            $(".dapp-balance").html(balance.toNumber());

            App.loading = false;
            loader.hide();
            content.show();
          })
          .catch(function(error) {
            console.error("Error loading balance:", error);
            App.loading = false;
            loader.hide();
            content.show();
          });
      })
      .catch(function(error) {
        console.error("Error loading token sale data:", error);
        App.loading = false;
        loader.hide();
        content.show();
      });
  },

  buyTokens: function () {
    $("#content").hide();
    $("#loader").show();
    var numberOfTokens = $("#numberOfTokens").val();
    App.contracts.DappTokenSale67
      .deployed()
      .then(function (instance) {
        return instance.buyTokens(numberOfTokens, {
          from: App.account,
          value: numberOfTokens * App.tokenPrice,
          gas: 500000, // Gas limit
        });
      })
      .then(function (result) {
        console.log("Tokens bought...");
        $("form").trigger("reset"); // reset number of tokens in form
        // Reload the page data to show updated balances
        return App.render();
      })
      .catch(function(error) {
        console.error("Error buying tokens:", error);
        $("#content").show();
        $("#loader").hide();
      });
  },
};

$(function () {
  $(window).load(function () {
    App.init();
  });
});
