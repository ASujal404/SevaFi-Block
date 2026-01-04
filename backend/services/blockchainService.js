import { ethers } from 'ethers';
import Transaction from '../models/Transaction.js';
import Milestone from '../models/Milestone.js';
import NGO from '../models/NGO.js';

const CONTRACT_ABI = [
  "event DonationReceived(address indexed donor, uint256 amount, uint256 timestamp)",
  "event MilestoneCreated(uint256 indexed milestoneId, address indexed ngo, uint256 amount, string description)",
  "event ExpenseProofSubmitted(uint256 indexed milestoneId, string ipfsHash)",
  "event MilestoneApproved(uint256 indexed milestoneId, address indexed validator)",
  "event MilestoneRejected(uint256 indexed milestoneId, address indexed validator, string reason)",
  "event FundsReleased(uint256 indexed milestoneId, address indexed ngo, uint256 amount)",
  "event FundsFrozen(uint256 indexed milestoneId, address indexed ngo, uint256 amount)",
  "function getContractStats() view returns (uint256 _totalDonations, uint256 _totalReleased, uint256 _totalFrozen, uint256 _contractBalance, uint256 _milestoneCount)",
  "function getMilestone(uint256 _milestoneId) view returns (uint256 id, uint256 amount, string memory description, string memory ipfsHash, uint8 status, address ngoAddress, uint256 createdAt, uint256 verifiedAt)",
  "function getNGOMilestones(address _ngo) view returns (uint256[] memory)",
  "function getDonations() view returns (tuple(address donor, uint256 amount, uint256 timestamp, bool isActive)[] memory)"
];

let provider = null;
let contract = null;
let eventListeners = [];

export const initializeBlockchainService = async () => {
  try {
    const rpcUrl = process.env.RPC_URL || 'http://localhost:8545';
    const contractAddress = process.env.CONTRACT_ADDRESS;

    if (!contractAddress) {
      console.warn('⚠️  Contract address not configured. Blockchain service disabled.');
      return false;
    }

    provider = new ethers.JsonRpcProvider(rpcUrl);
    contract = new ethers.Contract(contractAddress, CONTRACT_ABI, provider);

    console.log('✅ Blockchain service initialized');
    return true;
  } catch (error) {
    console.error('❌ Blockchain service initialization error:', error.message);
    return false;
  }
};

export const listenToBlockchainEvents = async () => {
  if (!contract) {
    console.warn('⚠️  Contract not initialized. Cannot listen to events.');
    return;
  }

  try {
    // Listen to DonationReceived events
    contract.on('DonationReceived', async (donor, amount, timestamp) => {
      await handleDonationEvent(donor, amount, timestamp);
    });

    // Listen to MilestoneCreated events
    contract.on('MilestoneCreated', async (milestoneId, ngo, amount, description) => {
      await handleMilestoneCreatedEvent(milestoneId, ngo, amount, description);
    });

    // Listen to MilestoneApproved events
    contract.on('MilestoneApproved', async (milestoneId, validator) => {
      await handleMilestoneApprovedEvent(milestoneId, validator);
    });

    // Listen to MilestoneRejected events
    contract.on('MilestoneRejected', async (milestoneId, validator, reason) => {
      await handleMilestoneRejectedEvent(milestoneId, validator, reason);
    });

    // Listen to FundsReleased events
    contract.on('FundsReleased', async (milestoneId, ngo, amount) => {
      await handleFundsReleasedEvent(milestoneId, ngo, amount);
    });

    // Listen to FundsFrozen events
    contract.on('FundsFrozen', async (milestoneId, ngo, amount) => {
      await handleFundsFrozenEvent(milestoneId, ngo, amount);
    });

    console.log('✅ Blockchain event listeners activated');
  } catch (error) {
    console.error('❌ Error setting up event listeners:', error.message);
  }
};

const handleDonationEvent = async (donor, amount, timestamp) => {
  try {
    const valueInEth = parseFloat(ethers.formatEther(amount));
    
    const transaction = new Transaction({
      transactionHash: `donation_${donor}_${timestamp}`,
      blockNumber: 0,
      from: donor.toLowerCase(),
      to: 'contract',
      value: amount.toString(),
      valueInEth,
      type: 'donation',
      timestamp: new Date(parseInt(timestamp) * 1000),
      status: 'confirmed'
    });

    await transaction.save();
    console.log(`✅ Donation recorded: ${valueInEth} ETH from ${donor}`);
  } catch (error) {
    console.error('❌ Error handling donation event:', error.message);
  }
};

const handleMilestoneCreatedEvent = async (milestoneId, ngo, amount, description) => {
  try {
    const ngoDoc = await NGO.findOne({ walletAddress: ngo.toLowerCase() });
    if (ngoDoc) {
      ngoDoc.milestonesCount += 1;
      await ngoDoc.save();
    }
    console.log(`✅ Milestone created: ID ${milestoneId} for NGO ${ngo}`);
  } catch (error) {
    console.error('❌ Error handling milestone created event:', error.message);
  }
};

const handleMilestoneApprovedEvent = async (milestoneId, validator) => {
  try {
    const milestone = await Milestone.findOne({ milestoneId: parseInt(milestoneId) });
    if (milestone) {
      milestone.status = 'approved';
      milestone.validatorAddress = validator.toLowerCase();
      milestone.verifiedAt = new Date();
      await milestone.save();

      const ngo = await NGO.findById(milestone.ngoId);
      if (ngo) {
        ngo.approvedMilestones += 1;
        ngo.totalReleased += milestone.amount;
        await ngo.save();
      }
    }
    console.log(`✅ Milestone ${milestoneId} approved by ${validator}`);
  } catch (error) {
    console.error('❌ Error handling milestone approved event:', error.message);
  }
};

const handleMilestoneRejectedEvent = async (milestoneId, validator, reason) => {
  try {
    const milestone = await Milestone.findOne({ milestoneId: parseInt(milestoneId) });
    if (milestone) {
      milestone.status = 'rejected';
      milestone.validatorAddress = validator.toLowerCase();
      milestone.rejectionReason = reason;
      milestone.verifiedAt = new Date();
      await milestone.save();

      const ngo = await NGO.findById(milestone.ngoId);
      if (ngo) {
        ngo.rejectedMilestones += 1;
        await ngo.save();
      }
    }
    console.log(`✅ Milestone ${milestoneId} rejected by ${validator}`);
  } catch (error) {
    console.error('❌ Error handling milestone rejected event:', error.message);
  }
};

const handleFundsReleasedEvent = async (milestoneId, ngo, amount) => {
  try {
    const milestone = await Milestone.findOne({ milestoneId: parseInt(milestoneId) });
    if (milestone) {
      milestone.status = 'approved';
      await milestone.save();
    }
    console.log(`✅ Funds released: ${ethers.formatEther(amount)} ETH to ${ngo}`);
  } catch (error) {
    console.error('❌ Error handling funds released event:', error.message);
  }
};

const handleFundsFrozenEvent = async (milestoneId, ngo, amount) => {
  try {
    const milestone = await Milestone.findOne({ milestoneId: parseInt(milestoneId) });
    if (milestone) {
      milestone.status = 'frozen';
      await milestone.save();

      const ngoDoc = await NGO.findOne({ walletAddress: ngo.toLowerCase() });
      if (ngoDoc) {
        ngoDoc.totalFrozen += parseFloat(ethers.formatEther(amount));
        await ngoDoc.save();
      }
    }
    console.log(`✅ Funds frozen: ${ethers.formatEther(amount)} ETH for ${ngo}`);
  } catch (error) {
    console.error('❌ Error handling funds frozen event:', error.message);
  }
};

export const getContractStats = async () => {
  if (!contract) return null;
  try {
    const stats = await contract.getContractStats();
    return {
      totalDonations: ethers.formatEther(stats._totalDonations),
      totalReleased: ethers.formatEther(stats._totalReleased),
      totalFrozen: ethers.formatEther(stats._totalFrozen),
      contractBalance: ethers.formatEther(stats._contractBalance),
      milestoneCount: parseInt(stats._milestoneCount)
    };
  } catch (error) {
    console.error('❌ Error fetching contract stats:', error.message);
    return null;
  }
};

export const getMilestoneFromBlockchain = async (milestoneId) => {
  if (!contract) return null;
  try {
    const milestone = await contract.getMilestone(milestoneId);
    return {
      id: parseInt(milestone.id),
      amount: ethers.formatEther(milestone.amount),
      description: milestone.description,
      ipfsHash: milestone.ipfsHash,
      status: milestone.status,
      ngoAddress: milestone.ngoAddress,
      createdAt: new Date(parseInt(milestone.createdAt) * 1000),
      verifiedAt: milestone.verifiedAt !== 0n ? new Date(parseInt(milestone.verifiedAt) * 1000) : null
    };
  } catch (error) {
    console.error('❌ Error fetching milestone from blockchain:', error.message);
    return null;
  }
};

export const getNGOMilestonesFromBlockchain = async (ngoAddress) => {
  if (!contract) return [];
  try {
    const milestoneIds = await contract.getNGOMilestones(ngoAddress);
    return milestoneIds.map(id => parseInt(id));
  } catch (error) {
    console.error('❌ Error fetching NGO milestones from blockchain:', error.message);
    return [];
  }
};

export const getDonationsFromBlockchain = async () => {
  if (!contract) return [];
  try {
    const donations = await contract.getDonations();
    return donations.map(d => ({
      donor: d.donor,
      amount: ethers.formatEther(d.amount),
      timestamp: new Date(parseInt(d.timestamp) * 1000),
      isActive: d.isActive
    }));
  } catch (error) {
    console.error('❌ Error fetching donations from blockchain:', error.message);
    return [];
  }
};

export const stopListeningToEvents = () => {
  if (contract) {
    contract.removeAllListeners();
    console.log('✅ Event listeners stopped');
  }
};
