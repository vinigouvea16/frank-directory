Based on the fti_alignment_for_ron, after our meeting, he said he must check with the Board to establish the criteria correctly. But he raised some flags:
- on factor 1 there should not be a penalty for recent ownership changes, that rule does not make sense.
- factor 2 - the current auto decline should be set up for auto decline if it is a SFF.
- factor 3 he already have the human staff necessary for that step(we need to think on how they'll be able to add that verification for the facilities)
- The - sort of official - score bands are confirmed: he's ideia is to make platinum as it should something super premium that it might even create a sort of press review. So platinum should be 90-100, gold 75-89, silver 55-74, anything below 55 needs attention.TBD: Exclusion rate, if you fall below a certain score you're not visible. Also there's no bronze tier.


# Frank directory

## Beta version of the directory:
- we should not stress about facilities that don't show up on our report, for now.

- For the beta version Platinum will have a lower threshold, because on our last analysis there were no platinum facilities, if we use the same criteria to generate the FTI, we'll have the same results, so in order for Ron to reach highest scored facilities on the directory, we need to adjust the platinum threshold to be anything above 81? we need to be able to get at least a few facilities with platinum to Ron reach them out and show them frank.

### scorecard-preview
You know how we created the scorecard-preview? We'll adjust them to be the standard view for platinum facilities -> my initial ideia is that that would be for credentialed, but since there will not be any credentialed facilities for a while, we need to use that for some sort of marketing. Got it?
On the scorecard-preview theres a "beta assessment" tag, we need to add this information instead: _this is a frank credentialed facility_
+ section: what it means to be credentialed etc

i'd like to fix the score band context card colors + progress bars, there should be some colors indicating the progress on the bar, making it more visually clear.


### bugs and questions
- Why the needs attention facilities scores are 0 points?(is it because of factor 02?)
- There are some facilities that have warnings AND have score different than 0, but others facilities scored 0 also have warnings but their score is zero. How come?
- We need to fix the filter tab, if i set a certain zip code and 25 miles, the tabs for filter only add up to 50 but show more, for example: zip code 91361, the tabs are: gold(43), silver(5), needs attention(2), but if i hit the needs attention tab, it displays like 20 facilities. Should we remove the 50 facilities cap on the tabs?
- Can we show the penalty? like something on the facility page that describes the penalty
- Frank's take/assessment -> how to train frank's voice into an AI? Ron said he'd like to have the frank's assessment(frank's take is a better name in my opinion, tho.) on those platinum facilities(that are present on the /scorecard-preview) This might be a further implementation but we need to have the franks take on this platinum facilities for the beta version
- Also, i need help to understand what Active enforcement action and OIG are, what do they mean?

## further implementations:
- The score band context section on the /scorecard-preview might be relocated to frank landing page
- on the navbar of whats theres a frank link that will be turned 'whatsfran' that will be a dropdown menu. 
- TBD: tier query for all facilities. Lets considered that on the b2b side, when we create a credentialed login -> query for all facilities filtered by tiers. (this might be a whole other directory)
- AI training for frank's voice?

<!-- ### notes
Facility 55566 -> works as it should(score + red flags)
how come facility 55443 gets zero points? (0 points + red flags)
warning: https://frank-directory.vercel.app/facility/555579

### fti_alignment_for_ron:
Factor 4 questionary - should we try creating a questionary to help Ron with the board?
Factor 6 must be rethought? - Youre not paying to be in! youre paying to be reviewed, that is transparency. -->